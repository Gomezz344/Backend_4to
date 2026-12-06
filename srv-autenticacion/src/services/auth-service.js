const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repository = require('../repositories/auth-repository');
const emailService = require('./email-service');
const env = require('../config/env');
const HttpError = require('../utils/http-error');
const validation = require('../validation/auth-validation');

function randomCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function tokenFor(account) {
  return jwt.sign(
    { sub: String(account.id), email: account.correo },
    env.jwtSecret,
    { algorithm: 'HS256', issuer: env.jwtIssuer, expiresIn: env.jwtExpiresIn }
  );
}

async function issueVerification(account) {
  const codigo = randomCode();
  const venceEn = new Date(Date.now() + 15 * 60 * 1000);
  await repository.createVerification({
    cuentaId: account.id,
    codigoHash: hashCode(codigo),
    venceEn
  });

  try {
    await emailService.sendVerification({
      correo: account.correo,
      nombre: account.nombre,
      codigo,
      venceEn
    });
    return true;
  } catch (error) {
    const details = {
      message: error && error.message,
      status: error && error.status,
      text: error && error.text,
      name: error && error.name
    };

    console.error(
      'No se pudo enviar el correo de verificacion:',
      JSON.stringify(details)
    );
    return false;
  }
}

async function register(body) {
  const correo = validation.email(body && body.correo);
  const password = validation.password(body && body.password);
  const nombre = validation.name(body && body.nombre);
  const passwordHash = await bcrypt.hash(password, 12);
  const account = await repository.createAccount({ correo, nombre, passwordHash });
  const correoEnviado = await issueVerification(account);
  return {
    id: account.id,
    correo: account.correo,
    nombre: account.nombre,
    correoVerificado: false,
    correoEnviado
  };
}

async function verify(correoValue, codigoValue) {
  const correo = validation.email(correoValue);
  const codigo = validation.code(codigoValue);
  const account = await repository.findByEmail(correo);
  if (!account) throw new HttpError(400, 'Codigo invalido, usado o vencido');
  const verification = await repository.findActiveVerification(account.id);
  if (!verification || verification.intentos >= 5 || new Date(verification.vence_en) < new Date()) {
    throw new HttpError(400, 'Codigo invalido, usado o vencido');
  }

  if (hashCode(codigo) !== verification.codigo_hash) {
    await repository.incrementAttempts(verification.id);
    throw new HttpError(400, 'Codigo invalido, usado o vencido');
  }

  const used = await repository.useVerification(verification.id, account.id);
  if (!used) throw new HttpError(400, 'Codigo invalido, usado o vencido');
  return { mensaje: 'Correo verificado correctamente' };
}

async function resend(correoValue) {
  const correo = validation.email(correoValue);
  const account = await repository.findByEmail(correo);
  if (!account) throw new HttpError(404, 'Cuenta no encontrada');
  if (account.correoVerificado) throw new HttpError(400, 'El correo ya esta verificado');
  const correoEnviado = await issueVerification(account);
  return { mensaje: 'Verificacion reenviada', correoEnviado };
}

async function login(body) {
  const correo = validation.email(body && body.correo);
  const password = typeof (body && body.password) === 'string' ? body.password : '';
  const account = await repository.findByEmail(correo);
  const valid = account && account.passwordHash
    ? await bcrypt.compare(password, account.passwordHash)
    : false;
  if (!valid) throw new HttpError(401, 'Correo o contraseña incorrectos');
  if (!account.correoVerificado) throw new HttpError(403, 'El correo no esta verificado');
  return { token: tokenFor(account), tipo: 'Bearer', expiraEn: env.jwtExpiresIn };
}

async function profile(id) {
  const account = await repository.findById(id);
  if (!account) throw new HttpError(404, 'Cuenta no encontrada');
  return account;
}

async function accounts() {
  return repository.findAllAccounts();
}

module.exports = { register, verify, resend, login, profile, accounts };


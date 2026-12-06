const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');

async function sendVerification({ correo, nombre, codigo, venceEn }) {
  const { serviceId, templateId, publicKey, privateKey } = env.emailjs;
  if (!serviceId || !templateId || !publicKey || !privateKey) {
    throw new Error('EmailJS no esta configurado');
  }

  await emailjs.send(
    serviceId,
    templateId,
    {
      to_email: correo,
      to_name: nombre,
      verification_code: codigo,
      expires_at: venceEn.toISOString()
    },
    { publicKey, privateKey }
  );
}

module.exports = { sendVerification };


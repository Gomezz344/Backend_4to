const pool = require('../config/database');

function mapAccount(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    correo: row.correo,
    nombre: row.nombre,
    correoVerificado: row.correo_verificado,
    creadoEn: row.creado_en
  };
}

async function findByEmail(correo) {
  const result = await pool.query(
    'select id, correo, nombre, password_hash, correo_verificado, creado_en ' +
    'from authentication.cuenta where correo = $1',
    [correo]
  );
  if (!result.rows[0]) return null;
  return { ...mapAccount(result.rows[0]), passwordHash: result.rows[0].password_hash };
}

async function findById(id) {
  const result = await pool.query(
    'select id, correo, nombre, correo_verificado, creado_en ' +
    'from authentication.cuenta where id = $1',
    [id]
  );
  return mapAccount(result.rows[0]);
}

async function findAllAccounts() {
  const result = await pool.query(
    'select id, correo, nombre, correo_verificado, creado_en ' +
    'from authentication.cuenta order by creado_en desc'
  );
  return result.rows.map(mapAccount);
}

async function createAccount({ correo, nombre, passwordHash }) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const account = await client.query(
      'insert into authentication.cuenta (correo, nombre, password_hash) ' +
      'values ($1, $2, $3) returning id, correo, nombre, correo_verificado, creado_en',
      [correo, nombre, passwordHash]
    );
    await client.query('commit');
    return mapAccount(account.rows[0]);
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

async function createVerification({ cuentaId, codigoHash, venceEn }) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(
      'update authentication.verificacion_correo set usado_en = now() ' +
      'where cuenta_id = $1 and usado_en is null',
      [cuentaId]
    );
    const result = await client.query(
      'insert into authentication.verificacion_correo ' +
      '(cuenta_id, codigo_hash, vence_en) values ($1, $2, $3) ' +
      'returning id, vence_en',
      [cuentaId, codigoHash, venceEn]
    );
    await client.query('commit');
    return result.rows[0];
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

async function findActiveVerification(cuentaId) {
  const result = await pool.query(
    'select id, codigo_hash, vence_en, intentos from authentication.verificacion_correo ' +
    'where cuenta_id = $1 and usado_en is null order by id desc limit 1',
    [cuentaId]
  );
  return result.rows[0] || null;
}

async function incrementAttempts(id) {
  await pool.query(
    'update authentication.verificacion_correo set intentos = least(intentos + 1, 5) ' +
    'where id = $1 and usado_en is null',
    [id]
  );
}

async function useVerification(id, cuentaId) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const result = await client.query(
      'update authentication.verificacion_correo set usado_en = now() ' +
      'where id = $1 and cuenta_id = $2 and usado_en is null and intentos < 5 ' +
      'returning id',
      [id, cuentaId]
    );
    if (!result.rows[0]) {
      await client.query('rollback');
      return false;
    }
    await client.query(
      'update authentication.cuenta set correo_verificado = true, actualizado_en = now() ' +
      'where id = $1',
      [cuentaId]
    );
    await client.query('commit');
    return true;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

async function createOAuthState({ stateHash, proveedor, redirectUri, venceEn }) {
  await pool.query(
    'insert into authentication.oauth_state ' +
    '(state_hash, proveedor, redirect_uri, vence_en) values ($1, $2, $3, $4)',
    [stateHash, proveedor, redirectUri, venceEn]
  );
}

async function consumeOAuthState(stateHash) {
  const result = await pool.query(
    'update authentication.oauth_state set usado_en = now() ' +
    'where state_hash = $1 and usado_en is null and vence_en > now() ' +
    'returning proveedor, redirect_uri',
    [stateHash]
  );
  return result.rows[0] || null;
}

async function findIdentity(proveedor, proveedorUsuarioId) {
  const result = await pool.query(
    'select c.id, c.correo, c.nombre, c.correo_verificado, c.creado_en ' +
    'from authentication.identidad_proveedor i ' +
    'join authentication.cuenta c on c.id = i.cuenta_id ' +
    'where i.proveedor = $1 and i.proveedor_usuario_id = $2',
    [proveedor, proveedorUsuarioId]
  );
  return mapAccount(result.rows[0]);
}

async function createOAuthAccount({ correo, nombre, proveedor, proveedorUsuarioId }) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const accountResult = await client.query(
      'insert into authentication.cuenta ' +
      '(correo, nombre, password_hash, correo_verificado) values ($1, $2, null, true) ' +
      'returning id, correo, nombre, correo_verificado, creado_en',
      [correo, nombre]
    );
    const account = mapAccount(accountResult.rows[0]);
    await client.query(
      'insert into authentication.identidad_proveedor ' +
      '(cuenta_id, proveedor, proveedor_usuario_id, correo_proveedor) ' +
      'values ($1, $2, $3, $4)',
      [account.id, proveedor, proveedorUsuarioId, correo]
    );
    await client.query('commit');
    return account;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

async function findOrCreateOAuthAccount({ correo, nombre, proveedor, proveedorUsuarioId }) {
  const existingIdentity = await findIdentity(proveedor, proveedorUsuarioId);
  if (existingIdentity) return existingIdentity;

  const existingAccount = await findByEmail(correo);
  if (existingAccount) {
    await pool.query(
      'insert into authentication.identidad_proveedor ' +
      '(cuenta_id, proveedor, proveedor_usuario_id, correo_proveedor) ' +
      'values ($1, $2, $3, $4) on conflict (proveedor, proveedor_usuario_id) do nothing',
      [existingAccount.id, proveedor, proveedorUsuarioId, correo]
    );
    if (!existingAccount.correoVerificado || existingAccount.passwordHash) {
      await pool.query(
        'update authentication.cuenta set correo_verificado = true, password_hash = null, actualizado_en = now() ' +
        'where id = $1',
        [existingAccount.id]
      );
    }
    return findById(existingAccount.id);
  }

  return createOAuthAccount({ correo, nombre, proveedor, proveedorUsuarioId });
}

async function createOAuthCode({ codeHash, cuentaId, venceEn }) {
  await pool.query(
    'insert into authentication.oauth_code (codigo_hash, cuenta_id, vence_en) ' +
    'values ($1, $2, $3)',
    [codeHash, cuentaId, venceEn]
  );
}

async function consumeOAuthCode(codeHash) {
  const result = await pool.query(
    'update authentication.oauth_code set usado_en = now() ' +
    'where codigo_hash = $1 and usado_en is null and vence_en > now() ' +
    'returning cuenta_id',
    [codeHash]
  );
  return result.rows[0] || null;
}

module.exports = {
  findByEmail,
  findById,
  findAllAccounts,
  createAccount,
  createVerification,
  findActiveVerification,
  incrementAttempts,
  useVerification,
  createOAuthState,
  consumeOAuthState,
  findOrCreateOAuthAccount,
  createOAuthCode,
  consumeOAuthCode
};


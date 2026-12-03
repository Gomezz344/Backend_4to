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

module.exports = {
  findByEmail,
  findById,
  createAccount,
  createVerification,
  findActiveVerification,
  incrementAttempts,
  useVerification
};


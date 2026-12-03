const pool = require('../config/database');

function map(row) {
  return {
    id: Number(row.id),
    usuarioId: Number(row.usuario_id),
    numero: row.numero,
    tipo: row.tipo,
    activo: row.activo
  };
}

async function findAll(usuarioId) {
  const params = [];
  let query = 'select id, usuario_id, numero, tipo, activo from personal_management.telefono';
  if (usuarioId !== undefined) {
    params.push(usuarioId);
    query += ' where usuario_id = $1';
  }
  query += ' order by id';
  const result = await pool.query(query, params);
  return result.rows.map(map);
}

async function create(telefono) {
  const result = await pool.query(
    'insert into personal_management.telefono (usuario_id, numero, tipo, activo) ' +
    'values ($1, $2, $3, $4) returning id, usuario_id, numero, tipo, activo',
    [telefono.usuarioId, telefono.numero, telefono.tipo, telefono.activo]
  );
  return map(result.rows[0]);
}

async function update(id, telefono) {
  const result = await pool.query(
    'update personal_management.telefono set usuario_id = $1, numero = $2, ' +
    'tipo = $3, activo = $4, actualizado_en = now() where id = $5 ' +
    'returning id, usuario_id, numero, tipo, activo',
    [telefono.usuarioId, telefono.numero, telefono.tipo, telefono.activo, id]
  );
  return result.rows[0] ? map(result.rows[0]) : null;
}

async function remove(id) {
  const result = await pool.query(
    'delete from personal_management.telefono where id = $1', [id]
  );
  return result.rowCount > 0;
}

module.exports = { findAll, create, update, remove };


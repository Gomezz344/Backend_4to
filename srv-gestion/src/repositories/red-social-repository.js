const pool = require('../config/database');

function map(row) {
  return { id: Number(row.id), nombre: row.nombre };
}

async function findAll() {
  const result = await pool.query(
    'select id, nombre from personal_management.red_social order by id'
  );
  return result.rows.map(map);
}

async function create(red) {
  const result = await pool.query(
    'insert into personal_management.red_social (nombre) values ($1) returning id, nombre',
    [red.nombre]
  );
  return map(result.rows[0]);
}

async function update(id, red) {
  const result = await pool.query(
    'update personal_management.red_social set nombre = $1, actualizado_en = now() ' +
    'where id = $2 returning id, nombre',
    [red.nombre, id]
  );
  return result.rows[0] ? map(result.rows[0]) : null;
}

async function remove(id) {
  const result = await pool.query(
    'delete from personal_management.red_social where id = $1', [id]
  );
  return result.rowCount > 0;
}

module.exports = { findAll, create, update, remove };


const pool = require('../config/database');

function map(row) {
  return {
    redSocialId: Number(row.red_social_id),
    redSocial: row.red_social,
    usuarioId: Number(row.usuario_id),
    urlPerfil: row.url_perfil
  };
}

const select = 'select p.red_social_id, r.nombre as red_social, p.usuario_id, p.url_perfil ' +
  'from personal_management.perfil_social p ' +
  'join personal_management.red_social r on r.id = p.red_social_id';

async function findAll(usuarioId) {
  const params = [];
  let query = select;
  if (usuarioId !== undefined) {
    params.push(usuarioId);
    query += ' where p.usuario_id = $1';
  }
  query += ' order by p.usuario_id, p.red_social_id';
  const result = await pool.query(query, params);
  return result.rows.map(map);
}

async function create(perfil) {
  const result = await pool.query(
    'insert into personal_management.perfil_social ' +
    '(red_social_id, usuario_id, url_perfil) values ($1, $2, $3) ' +
    'returning red_social_id, usuario_id, url_perfil',
    [perfil.redSocialId, perfil.usuarioId, perfil.urlPerfil]
  );
  const rows = await pool.query(select + ' where p.red_social_id = $1 and p.usuario_id = $2',
    [perfil.redSocialId, perfil.usuarioId]);
  return map(rows.rows[0]);
}

async function update(redSocialId, usuarioId, urlPerfil) {
  const result = await pool.query(
    'update personal_management.perfil_social set url_perfil = $1, actualizado_en = now() ' +
    'where red_social_id = $2 and usuario_id = $3 ' +
    'returning red_social_id, usuario_id, url_perfil',
    [urlPerfil, redSocialId, usuarioId]
  );
  if (!result.rows[0]) return null;
  const rows = await pool.query(select + ' where p.red_social_id = $1 and p.usuario_id = $2',
    [redSocialId, usuarioId]);
  return map(rows.rows[0]);
}

async function remove(redSocialId, usuarioId) {
  const result = await pool.query(
    'delete from personal_management.perfil_social ' +
    'where red_social_id = $1 and usuario_id = $2',
    [redSocialId, usuarioId]
  );
  return result.rowCount > 0;
}

module.exports = { findAll, create, update, remove };


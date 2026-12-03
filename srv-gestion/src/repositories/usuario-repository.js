const pool = require('../config/database');

function mapUsuario(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    nombres: row.nombres,
    apellidos: row.apellidos,
    fechaNacimiento: row.fecha_nacimiento,
    edad: calcularEdad(row.fecha_nacimiento),
    ciudad: row.ciudad,
    estado: row.estado
  };
}

function calcularEdad(value) {
  const birth = new Date(value + 'T00:00:00Z');
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday = now.getUTCMonth() < birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

async function findAll() {
  const result = await pool.query(
    'select id, nombres, apellidos, fecha_nacimiento, ciudad, estado ' +
    'from personal_management.usuario where estado = true order by id'
  );
  return result.rows.map(mapUsuario);
}

async function findById(id) {
  const result = await pool.query(
    'select id, nombres, apellidos, fecha_nacimiento, ciudad, estado ' +
    'from personal_management.usuario where id = $1 and estado = true',
    [id]
  );
  return mapUsuario(result.rows[0]);
}

async function findByIdWithRelations(id) {
  const [usuarioResult, telefonosResult, perfilesResult] = await Promise.all([
    pool.query(
      'select id, nombres, apellidos, fecha_nacimiento, ciudad, estado ' +
      'from personal_management.usuario where id = $1 and estado = true',
      [id]
    ),
    pool.query(
      'select id, usuario_id, numero, tipo, activo from personal_management.telefono ' +
      'where usuario_id = $1 order by id',
      [id]
    ),
    pool.query(
      'select p.red_social_id, r.nombre as red_social, p.usuario_id, p.url_perfil ' +
      'from personal_management.perfil_social p ' +
      'join personal_management.red_social r on r.id = p.red_social_id ' +
      'where p.usuario_id = $1 order by p.red_social_id',
      [id]
    )
  ]);
  const usuario = mapUsuario(usuarioResult.rows[0]);
  if (!usuario) return null;
  usuario.telefonos = telefonosResult.rows.map((row) => ({
    id: Number(row.id),
    usuarioId: Number(row.usuario_id),
    numero: row.numero,
    tipo: row.tipo,
    activo: row.activo
  }));
  usuario.perfilesSociales = perfilesResult.rows.map((row) => ({
    redSocialId: Number(row.red_social_id),
    redSocial: row.red_social,
    usuarioId: Number(row.usuario_id),
    urlPerfil: row.url_perfil
  }));
  return usuario;
}

async function create(usuario) {
  const result = await pool.query(
    'insert into personal_management.usuario ' +
    '(nombres, apellidos, fecha_nacimiento, ciudad) values ($1, $2, $3, $4) ' +
    'returning id, nombres, apellidos, fecha_nacimiento, ciudad, estado',
    [usuario.nombres, usuario.apellidos, usuario.fechaNacimiento, usuario.ciudad]
  );
  return mapUsuario(result.rows[0]);
}

async function update(id, usuario) {
  const result = await pool.query(
    'update personal_management.usuario set nombres = $1, apellidos = $2, ' +
    'fecha_nacimiento = $3, ciudad = $4, actualizado_en = now() ' +
    'where id = $5 and estado = true ' +
    'returning id, nombres, apellidos, fecha_nacimiento, ciudad, estado',
    [usuario.nombres, usuario.apellidos, usuario.fechaNacimiento, usuario.ciudad, id]
  );
  return mapUsuario(result.rows[0]);
}

async function softDelete(id) {
  const result = await pool.query(
    'update personal_management.usuario set estado = false, actualizado_en = now() ' +
    'where id = $1 and estado = true returning id',
    [id]
  );
  return result.rowCount > 0;
}

module.exports = { findAll, findById, findByIdWithRelations, create, update, softDelete };


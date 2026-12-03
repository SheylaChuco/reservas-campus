const AppError = require('../utils/AppError');
const { parsearId, textoObligatorio } = require('../utils/validaciones');
const categoriaRepository = require('../repositories/categoria.repository');

const NOMBRE_DUPLICADO = 'Ya existe una categoría con ese nombre';

function listar() {
  return categoriaRepository.listar();
}

async function crear({ nombre } = {}) {
  const nombreLimpio = textoObligatorio(nombre, 'nombre');

  if (await categoriaRepository.buscarPorNombre(nombreLimpio)) {
    throw new AppError(409, NOMBRE_DUPLICADO);
  }

  try {
    return await categoriaRepository.crear({ nombre: nombreLimpio });
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, NOMBRE_DUPLICADO);
    throw error;
  }
}

async function actualizar(idParam, { nombre } = {}) {
  const id = parsearId(idParam);
  const nombreLimpio = textoObligatorio(nombre, 'nombre');

  if (!(await categoriaRepository.buscarPorId(id))) {
    throw new AppError(404, 'Categoría no encontrada');
  }

  const otra = await categoriaRepository.buscarPorNombre(nombreLimpio);
  if (otra && otra.id !== id) throw new AppError(409, NOMBRE_DUPLICADO);

  try {
    return await categoriaRepository.actualizar(id, { nombre: nombreLimpio });
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, NOMBRE_DUPLICADO);
    throw error;
  }
}

module.exports = { listar, crear, actualizar };

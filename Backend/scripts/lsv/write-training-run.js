import { mkdir, open, rmdir, unlink } from 'node:fs/promises';
import { dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const publicFrontend = fileURLToPath(new URL('../../../Frontend/public/', import.meta.url));

/**
 * Escribe una ejecución local en un directorio nuevo y deja el modelo al final del proceso.
 * @param {string} output Ruta elegida por el operador.
 * @param {object} model Artefacto ya validado por el entrenador.
 * @param {object} report Evaluación y huellas de los lotes privados.
 * @returns {Promise<string>} Ruta absoluta de la ejecución completada.
 */
export async function writeTrainingRun(output, model, report) {
  const directory = resolve(output);
  const publicPath = relative(publicFrontend, directory);
  if (!isAbsolute(publicPath) && !/^\.\.(?:[/\\]|$)/.test(publicPath))
    throw new Error('El entrenamiento solo exporta artefactos fuera de Frontend/public.');
  await mkdir(dirname(directory), { recursive: true });
  try {
    await mkdir(directory, { mode: 0o700 });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('Usa un directorio nuevo para no sobrescribir un modelo, informe o lote.', {
      cause: error,
    });
  }
  const created = [];
  try {
    for (const [name, contents] of [
      ['evaluation.json', JSON.stringify(report, null, 2)],
      ['lsv-model.json', JSON.stringify(model)],
    ]) {
      const path = join(directory, name);
      const file = await open(path, 'wx', 0o600);
      created.push(path);
      try {
        await file.writeFile(contents);
      } finally {
        await file.close();
      }
    }
  } catch (error) {
    await Promise.allSettled(created.map((path) => unlink(path)));
    await rmdir(directory).catch(() => {});
    throw error;
  }
  return directory;
}

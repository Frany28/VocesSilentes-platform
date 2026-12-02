import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createLabDataset } from '../../../shared/lsv/lab-dataset.js';
import { syntheticRecording } from '../../tests/fixtures/lsv-synthetic.js';

const lab = '/student/practice/model-lab';
const fileInput = 'input[accept=".json,application/json"]:not(.model-settings input)';

/**
 * Comprueba IndexedDB real, recarga y protección ante otra pestaña con un lote de solo software.
 * @param {{page: object, results: object, output: string}} context Navegador y base de prueba aislados.
 * @returns {Promise<void>} Evidencia de recuperación, integridad y borrado.
 */
export async function reviewTrainingDraft({ page, results, output }) {
  const sample = { ...syntheticRecording('E', 'train'), reviewStatus: 'PENDING_LSV_REVIEW' };
  const metadata = { datasetId: randomUUID(), exportedAt: new Date().toISOString() };
  const path = join(output, `software-pilot-${metadata.datasetId}.json`);
  await writeFile(path, JSON.stringify(createLabDataset([sample], metadata)), { flag: 'wx' });

  const openPilot = async () => {
    await page.navigate(lab);
    await page.wait(`[...document.querySelectorAll('select')].some(
      select => select.labels?.[0]?.textContent === 'Flujo de entrenamiento' && !select.disabled)`);
    await page.evaluate(`(() => {
      const flow = [...document.querySelectorAll('select')]
        .find(node => node.labels?.[0]?.textContent === 'Flujo de entrenamiento');
      flow.value = 'vowels';
      flow.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await page.wait(
      `document.querySelector('[aria-label="Cobertura del piloto de vocales y NONE"]')`,
    );
    await page.wait('!document.body.textContent.includes("Abriendo la copia local")');
  };
  await openPilot();
  const options = await page.evaluate(`[...document.querySelectorAll('select')].find(
    select => select.labels?.[0]?.textContent === 'Etiqueta de la muestra').options.length`);
  assert.equal(options, 6);
  assert.equal(await page.evaluate('window.__cameraReview.calls'), 0);
  await page.click('Guardar lote en este navegador');
  await page.wait('document.body.textContent.includes("Muestras guardadas: 0")');
  await page.file(fileInput, path);
  await page.wait('document.body.textContent.includes("Muestras guardadas: 1")');
  await openPilot();
  await page.wait('document.body.textContent.includes("Muestras guardadas: 1")');
  await page.wait('document.body.textContent.includes("Pendientes de revisión LSV: 1")');
  const observed = await page.evaluate(`new Promise((resolve,reject)=>{
    const request = indexedDB.open('vs-lsv-lab', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('drafts');
      const all = tx.objectStore('drafts').getAll();
      tx.oncomplete = () => { db.close(); resolve(all.result[0].samples[0]); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  })`);
  assert.deepEqual(observed.frames, sample.frames);
  assert.equal(observed.id, sample.id);
  assert.equal(observed.reviewStatus, 'PENDING_LSV_REVIEW');
  await page.file(fileInput, path);
  await page.wait('document.body.textContent.includes("muestras repetidas o copiadas")');
  assert.ok(await page.evaluate('document.body.textContent.includes("Muestras guardadas: 1")'));

  assert.equal(
    await page.evaluate(`(async()=>{
    const {writeTrainingDraft}=await import('/src/features/student/recognition/training-draft-store.js');
    const key='software-only-concurrency';
    const first=await writeTrainingDraft(key,null,[]);
    const second=await writeTrainingDraft(key,first.revision,[]);
    try { await writeTrainingDraft(key,first.revision,null); return false; }
    catch (failure) { return failure.message.includes('otra pestaña'); }
    finally { await writeTrainingDraft(key,second.revision,null); }
  })()`),
    true,
  );

  await page.click('Vaciar lote local');
  await page.click('Cancelar');
  assert.ok(await page.evaluate('document.body.textContent.includes("Muestras guardadas: 1")'));
  await page.click('Vaciar lote local');
  await page.click('Vaciar lote');
  await page.wait('document.body.textContent.includes("Muestras en memoria: 0")');
  await openPilot();
  assert.ok(await page.evaluate('document.body.textContent.includes("Muestras en memoria: 0")'));
  assert.equal(await page.evaluate('window.__cameraReview.learningWrites'), 0);
  results.draft = {
    pilotClasses: 6,
    draftReloaded: true,
    timestampsPreserved: true,
    staleWriteRejected: true,
    duplicateRejected: true,
    draftDeleted: true,
  };
}

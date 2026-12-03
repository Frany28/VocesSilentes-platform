import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { alphabetModuleId, alphabetId } from '../learning/alphabet-source.js';
import { syntheticDataset, syntheticRecording } from '../../tests/fixtures/lsv-synthetic.js';
import { activityOrder } from '../../../Frontend/src/features/student/curriculum/vowel-rounds.js';
import { waitForAcademic } from '../academic/browser-session.js';
import { readLabDatasetSamples } from '../../../shared/lsv/lab-dataset.js';

const sampleInput = '[aria-label="Muestras recopiladas"] input[accept=".json,application/json"]';

async function reviewPublishedVowelAttempt(page) {
  await page.navigate('/student/practice');
  await page.wait('document.querySelector(\'.sign-practice-option[data-letter="E"] input\')');
  await page.evaluate(
    'document.querySelector(\'.sign-practice-option[data-letter="E"] input\').click()',
  );
  await page.wait('document.querySelector(".camera-target")?.textContent.includes("E")');
  await page.wait('document.querySelector(".manual-reference img")?.naturalWidth > 0');
  assert.equal(await page.evaluate('window.__cameraReview.demoRequests'), 0);
  await page.click('Cargar modelo de demostración');
  await page.wait('document.body.textContent.includes("Modelo de demostración · vocales")');
  assert.equal(await page.evaluate('window.__cameraReview.demoRequests'), 1);
  assert.equal(await page.evaluate('window.__cameraReview.calls'), 0);
  await page.click('Activar cámara');
  await page.wait('document.querySelector(\'.detection-status[data-hands="0"]\')');
  await page.click('Analizar mi seña');
  await page.wait('document.querySelector(\'.workspace-attempt[data-stage="capturing"]\')');
  await page.wait('document.querySelector(\'.workspace-attempt[data-stage="uncertain"]\')');
  await page.click('Intentar nuevamente');
  await page.wait('document.querySelector(\'.workspace-attempt[data-stage="capturing"]\')');
  assert.equal(
    await page.evaluate('document.body.textContent.includes("Resultado incierto")'),
    false,
  );
  await page.click('Detener cámara');
  assert.equal(await page.evaluate('window.__cameraReview.learningWrites'), 0);
}

/**
 * Revisa cámara desde una letra, cierre al avanzar, captura sin manos y worker matemático con fixture identificado.
 * @param {{page: object, browser: object, results: object, output: string}} context Navegador sintético y servicios aislados.
 * @returns {Promise<void>} Integración educativa y preparación del modelo; no evalúa señas reales.
 */
export async function reviewCameraJourney({ page, browser, results, output }) {
  await page.navigate(`/student/modules/${alphabetModuleId}/lessons/${alphabetId('m1-l02')}`);
  await page.wait('document.querySelector(".vowel-experience[data-position=intro]")');
  await page.click('Comenzar lección');
  await page.wait('document.querySelector(".vowel-experience[data-position=microclass]")');
  await page.click('Continuar');
  await page.wait('document.querySelector(".vowel-options[data-kind=identify] button")');
  await page.click(activityOrder('identify')[0]);
  assert.equal(await page.evaluate('window.__cameraReview.calls'), 0);
  await page.click('Ahora realiza la seña');
  await page.wait('document.querySelector(".manual-reference img")?.naturalWidth>0');
  await page.wait('document.querySelector(".camera-viewport")');
  await page.evaluate('window.__cameraReview.denyNext=true');
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("El permiso de cámara fue denegado")');
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Detener cámara")');
  assert.equal(
    await page.evaluate('document.querySelectorAll(".camera-exercise select").length'),
    0,
  );
  await page.capture('lesson-vowels-camera');
  await page.evaluate(`window.__reviewStream.getVideoTracks().forEach(track=>{
    track.stop();track.dispatchEvent(new Event('ended'));
  })`);
  await page.wait('document.body.textContent.includes("Se desconectó la cámara")');
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Detener cámara")');
  await page.evaluate('document.querySelector(".vowel-bridge-actions button:last-child").click()');
  await page.wait('!document.querySelector(".camera-viewport")');
  assert.equal(
    await page.evaluate(
      'window.__reviewStream.getTracks().every(track=>track.readyState==="ended")',
    ),
    true,
  );
  await page.navigate('/student/practice/model-lab');
  await page.wait('document.querySelector(".camera-viewport")');
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Detener cámara")');
  await page.wait('document.body.textContent.includes("Diagnóstico local de cámara")');
  await page.click('Diagnóstico local de cámara');
  await page.wait('/Última detección \\d+(?:\\.\\d+)? ms/.test(document.body.textContent)');
  const detectorSampleMs = await page.evaluate(
    'Number(document.body.textContent.match(/Última detección (\\d+(?:\\.\\d+)?) ms/)[1])',
  );
  await page.fill({ 'Código de participante': 'synthetic_browser_test' });
  await page.evaluate('document.querySelector("input[type=checkbox]").click()');
  await page.click('Capturar muestra');
  await page.wait('document.body.textContent.includes("Repite la muestra")');
  assert.ok(await page.evaluate('document.body.textContent.includes("Muestras en memoria: 0")'));
  await page.evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;`);
  assert.equal(
    await page.evaluate(
      'window.__reviewStream.getTracks().every(track=>track.readyState==="ended")',
    ),
    true,
  );
  const trainFixture = (method) =>
    page.evaluate(`new Promise((resolve,reject)=>{
    const worker=new Worker('/src/features/student/recognition/training.worker.js',{type:'module'});
    worker.onmessage=event=>{worker.terminate();resolve({algorithm:event.data.model?.algorithm,
      tests:event.data.report?.total,error:event.data.error??null});};worker.onerror=reject;
    worker.postMessage({method:${JSON.stringify(method)},samples:${JSON.stringify(syntheticDataset())}});})`);
  assert.deepEqual(await trainFixture('dtw'), { algorithm: 'LSV_DTW_1NN', tests: 2, error: null });
  assert.deepEqual(await trainFixture('static'), {
    algorithm: 'LSV_STATIC_1NN',
    tests: 2,
    error: null,
  });
  // Fixture matemático de software. No se instala ningún dato de prueba en el sitio.
  const batchPath = join(output, 'software-only-collected-samples.json');
  const ownBatch = [
    ...syntheticDataset(),
    ...['train', 'validation', 'test'].map((group, index) =>
      syntheticRecording('Ñ', group, 0.08 + index * 0.002),
    ),
  ];
  await writeFile(batchPath, JSON.stringify({ version: 1, samples: ownBatch }));
  await page.file(sampleInput, batchPath);
  await page.wait('document.body.textContent.includes("Muestras en memoria: 9")');
  await page.fill({ 'Consultar muestras por letra': 'Z' });
  await page.wait('document.body.textContent.includes("Sin muestras de Z en el lote.")');
  await browser.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: output });
  await page.click('Exportar muestras (.json)');
  await page.wait('/lsv-dataset-[a-f0-9-]+\\.json/.test(document.body.textContent)');
  const name = await page.evaluate(
    'document.body.textContent.match(/lsv-dataset-[a-f0-9-]+\\.json/)?.[0]',
  );
  const downloadedPath = join(output, name);
  const exported = await waitForAcademic(async () =>
    JSON.parse(await readFile(downloadedPath, 'utf8')),
  );
  assert.equal(exported.version, 2);
  assert.equal(readLabDatasetSamples(exported).length, 9);
  assert.deepEqual(exported.lettersAvailable, ['A', 'Ñ']);
  assert.equal(exported.coverage.find((row) => row.label === 'Ñ').validFrames, 60);
  await page.navigate('/student/practice/model-lab');
  await page.wait(
    `document.querySelector(${JSON.stringify(`${sampleInput}:enabled`)}) && document.body.textContent.includes("Muestras en memoria: 0")`,
  );
  await page.file(sampleInput, downloadedPath);
  await page.wait('document.body.textContent.includes("Muestras en memoria: 9")');
  await page.click('Cobertura de las 27 letras');
  await page.wait('document.querySelector(".alphabet-coverage[open] tbody")?.rows.length === 27');
  assert.equal(await page.evaluate('document.documentElement.scrollWidth<=innerWidth'), true);
  await page.click('Entrenar con mis muestras');
  await page.wait('document.body.textContent.includes("Modelo de tus muestras preparado")');
  await page.click('Usar este modelo para practicar');
  await page.wait('document.body.textContent.includes("Modelo activo: A, Ñ.")');
  await page.wait(`[...document.querySelectorAll('.alphabet-coverage tbody tr')]
    .some(row => row.cells[0].textContent.startsWith('Ñ') && row.textContent.includes('Reconocimiento habilitado'))`);
  await page.click('Exportar muestras (.json)');
  await page.click('Probar el modelo entrenado con mi cámara');
  await page.wait('document.querySelector(".sign-practice .camera-viewport")');
  assert.equal(
    await page.evaluate('document.querySelectorAll(".sign-practice input[type=radio]").length'),
    27,
  );
  assert.deepEqual(
    await page.evaluate(`[...document.querySelectorAll('.sign-practice-option:has([data-supported=true])')]
      .map(option=>option.dataset.letter)`),
    ['A', 'Ñ'],
  );
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Analizar mi seña")');
  await page.evaluate(
    `document.querySelector('.sign-practice-option[data-letter="Ñ"] input').click()`,
  );
  await page.wait('document.querySelector(".camera-target")?.textContent.includes("Ñ")');
  assert.equal(
    await page.evaluate('window.__reviewStream.getTracks().every(t=>t.readyState==="ended")'),
    true,
  );
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Analizar mi seña")');
  await page.evaluate(
    `document.querySelector('.sign-practice-option[data-letter="E"] input').click()`,
  );
  await page.wait('document.body.textContent.includes("Letra E · Práctica por observación")');
  assert.equal(
    await page.evaluate('document.body.textContent.includes("Analizar mi seña")'),
    false,
  );
  assert.equal(await page.evaluate('window.__cameraReview.demoRequests'), 0);
  await reviewPublishedVowelAttempt(page);
  results.journey = {
    lessonCamera: true,
    recoveredAfterDeniedPermission: true,
    recoveredAfterDisconnect: true,
    continuedWithoutManualHandSelection: true,
    stoppedOnNavigation: true,
    stoppedWhenHidden: true,
    detectorTimingMeasuredInLocalLab: true,
    detectorSampleMs,
    emptyCaptureRejected: true,
    workerSoftwareFixturePassed: true,
    staticWorkerSoftwareFixturePassed: true,
    collectedImportTrainActivateAndPractice: true,
    fullAlphabetPickerAndCoverage: true,
    motionLetterUsesManualCapture: true,
    datasetV2RoundTrip: true,
    publishedVowelDemoExplicitAndRetry: true,
  };
}

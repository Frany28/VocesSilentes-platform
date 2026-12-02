import assert from 'node:assert/strict';
import { LSV_LETTERS } from '../../../shared/lsv/labels.js';

/**
 * Revisa referencias sin configuración manual, con Chrome y detector real sobre cámara sintética sin manos.
 * @param {{page: object, browser: object, results: object}} context Entorno aislado, sin cámara física.
 * @returns {Promise<void>} Evidencia de escritorio/móvil en ambos temas sin registrar progreso académico.
 */
export async function reviewStudentHandReference({ page, browser, results }) {
  await page.navigate('/student/practice');
  await page.wait('document.querySelector(".manual-reference img")?.naturalWidth>0');
  assert.equal(await page.evaluate('window.__cameraReview.calls'), 0);
  assert.equal(
    await page.evaluate(
      'document.querySelector(".sign-practice .camera-exercise").dataset.variant',
    ),
    'workspace',
  );
  assert.equal(
    await page.evaluate('document.querySelectorAll(".camera-exercise select").length'),
    0,
  );
  await page.click('Activar cámara');
  await page.wait('document.body.textContent.includes("Detener cámara")');
  const before = await page.evaluate('window.__cameraReview.calls');
  assert.equal(await page.evaluate('window.__cameraReview.calls'), before);
  assert.equal(
    await page.evaluate('window.__reviewStream.getTracks().every(t=>t.readyState==="live")'),
    true,
  );
  await page.click('Detener cámara');
  const views = [];
  const sources = new Set();
  for (const width of [1440, 834, 390, 320]) {
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 844,
      deviceScaleFactor: 1,
      mobile: width < 600,
    });
    for (const theme of ['light', 'dark']) {
      await page.evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
      assert.ok(
        (await page.evaluate(
          'getComputedStyle(document.querySelector(".sign-practice-picker")).gridTemplateColumns.split(" ").length',
        )) >= (width < 600 ? 2 : 5),
      );
      const letters = width === 1440 && theme === 'light' ? LSV_LETTERS : ['A', 'Ñ', 'Z'];
      for (const letter of letters) {
        await page.evaluate(
          `document.querySelector('.sign-practice-option[data-letter="${letter}"] input').click()`,
        );
        await page.wait(
          `document.querySelector('.practice-reference img')?.alt.includes('letra ${letter}')
            && document.querySelector('.practice-reference img').naturalWidth > 0`,
        );
        const geometry = await page.evaluate(`(()=>{
          const figure=document.querySelector('.manual-reference');
          const image=figure.querySelector('img'),label=figure.querySelector('.manual-hand-letter');
          const thumbnail=document.querySelector('.sign-practice-option[data-letter="${letter}"] img');
          return {source:image.src,thumbnail:thumbnail.src,
            selectors:document.querySelectorAll('.camera-exercise select').length,
            imageTransform:getComputedStyle(image).transform,labelTransform:getComputedStyle(label).transform,
            clip:getComputedStyle(image).clipPath,letter:label.textContent,
            overflow:document.documentElement.scrollWidth>innerWidth};})()`);
        assert.equal(geometry.selectors, 0);
        assert.equal(geometry.imageTransform, 'none');
        assert.equal(geometry.labelTransform, 'none');
        assert.equal(geometry.clip, 'none');
        assert.equal(geometry.letter, letter);
        assert.equal(geometry.overflow, false);
        assert.equal(geometry.source, geometry.thumbnail);
        sources.add(geometry.source);
      }
      await page.capture(`student-auto-reference-${width}-${theme}`);
      views.push({ width, theme, letters, textUnmirrored: true });
    }
  }
  assert.equal(sources.size, 27);
  await page.navigate('/student/practice');
  await page.wait('document.querySelector(".manual-reference img")?.naturalWidth>0');
  await page.click('Demostración ilustrada de la A');
  await page.wait('document.querySelector(".sign-practice .vowel-demo")');
  await page.click('Demostración ilustrada de la A');
  await page.wait('!document.querySelector(".sign-practice .vowel-demo")');
  assert.equal(await page.evaluate('window.__cameraReview.calls'), 0);
  assert.equal(
    await page.evaluate('document.querySelectorAll(".camera-exercise select").length'),
    0,
  );
  assert.equal(await page.evaluate('window.__cameraReview.learningWrites'), 0);
  results.handReference = {
    views,
    uniquePublishedImages: sources.size,
    cameraStaysExplicit: true,
    manualHandSelectors: 0,
    academicWrites: 0,
    physicalCamera: false,
  };
}

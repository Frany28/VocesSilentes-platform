import { validateModel } from './classifier.js';
import { prepareCollectedRecording } from './collected-recording.js';
import { experimentalPrototypes } from './experimental-prototypes.js';
import { evaluateHands } from './hand-metrics.js';
import { LSV_LABELS } from './labels.js';
import { createSampleRegistry } from './sample-conflicts.js';
import { calibrationRadii, selectPrototypes } from './train-prototypes.js';
import { alphabetCoverage } from './alphabet-coverage.js';

const hands = ['Left', 'Right'];

function covers(negative, labels) {
  const scope = negative.reviewEvidence?.negativeFor;
  return !scope || labels.every((label) => scope.includes(label));
}

function practiceGroups(training) {
  return hands.flatMap((hand) => {
    const records = training.filter((s) => s.hand === hand);
    const positives = LSV_LABELS.filter(
      (label) => label !== 'NONE' && records.some((s) => s.label === label),
    );
    const negatives = records.filter((s) => s.label === 'NONE');
    // Selección determinista solo con train. Un negativo limitado no deshabilita las letras que sí cubre.
    const labels = negatives
      .map((sample) => positives.filter((label) => covers(sample, [label])))
      .toSorted((a, b) => b.length - a.length || a.join().localeCompare(b.join(), 'es'))[0];
    if (!labels?.length) return [];
    const samples = records.filter((s) =>
      s.label === 'NONE' ? covers(s, labels) : labels.includes(s.label),
    );
    const selected = [...labels, 'NONE'].flatMap((label) =>
      selectPrototypes(samples.filter((sample) => sample.label === label)),
    );
    return [{ hand, labels, ...experimentalPrototypes(selected), samples }];
  });
}

/**
 * Entrena y evalúa un lote propio por persona sin alterar sus registros ni publicar el modelo.
 * @param {object[]} samples Exportación del laboratorio, provisional o revisada.
 * @returns {object} Artefacto de práctica y cobertura con evaluación separada cuando es posible.
 */
export function trainCollectedModel(samples) {
  if (!Array.isArray(samples) || !samples.length || samples.length > 3000)
    throw new Error('Usa entre 1 y 3000 ejecuciones recopiladas');
  const registry = createSampleRegistry({ rejectReflections: true });
  const records = [];
  const excluded = [];
  for (const input of samples) {
    let record;
    try {
      record = prepareCollectedRecording(input);
    } catch (failure) {
      excluded.push({ label: input?.label ?? null, reason: failure.message });
      continue;
    }
    registry.add(record);
    records.push(record);
  }
  const groups = practiceGroups(records.filter((record) => record.partition === 'train'));
  const usable = groups.flatMap((group) => group.samples);
  if (!usable.length)
    throw new Error(
      `Se necesita una letra y una postura NONE consentidas y confirmadas con la misma mano en Entrenamiento. ${excluded.length} registros no pasan los requisitos de datos.`,
    );
  const eligible = records.filter((record) => {
    const group = groups.find((item) => item.hand === record.hand);
    if (record.label !== 'NONE' || !group || covers(record, group.labels)) return true;
    excluded.push({
      label: 'NONE',
      reason: 'La revisión de NONE no cubre todas las letras activadas para esta mano.',
    });
    return false;
  });
  const prototypes = groups.flatMap((group) => group.prototypes);
  const labels = LSV_LABELS.filter((label) => usable.some((s) => s.label === label));
  const coverage = hands.flatMap((hand) =>
    LSV_LABELS.map((label) => {
      const matching = eligible.filter((s) => s.hand === hand && s.label === label);
      const learned = usable.some((s) => s.hand === hand && s.label === label);
      const train = matching.filter((s) => s.partition === 'train').length;
      const validation = matching.filter((s) => s.partition === 'validation').length;
      const test = matching.filter((s) => s.partition === 'test').length;
      return {
        hand,
        label,
        train,
        validation,
        test,
        learned,
        calibrated: learned && validation > 0,
      };
    }),
  );
  const radiiByHand = Object.fromEntries(labels.map((label) => [label, {}]));
  for (const { hand, label, learned, calibrated } of coverage) {
    if (!learned) continue;
    const group = groups.find((item) => item.hand === hand);
    const validation = eligible.filter((s) => s.hand === hand && s.partition === 'validation');
    radiiByHand[label][hand] = calibrated
      ? calibrationRadii(validation, group.prototypes, [label]).radiiByHand[label][hand]
      : group.radii[label];
  }
  const model = validateModel({
    version: 1,
    algorithm: 'LSV_DTW_1NN',
    featureVersion: 'screen-pose-wrist-v1',
    status: 'EXPERIMENTAL',
    trainingMode: 'LOCAL_PROVISIONAL',
    usage: 'COLLECTED_SESSION_PRACTICE',
    labels,
    prototypes,
    radii: Object.fromEntries(
      labels.map((label) => [label, Math.max(...Object.values(radiiByHand[label]))]),
    ),
    radiiByHand,
    abstention: { method: 'COLLECTED_PER_HAND', minimumRelativeMargin: 0.15 },
    linguisticValidation: 'PENDING_LSV_REVIEW',
    partitions: null,
    metrics: null,
  });
  const test = eligible.filter((s) => s.partition === 'test');
  const evaluation = test.length ? evaluateHands(model, test) : null;
  return {
    model,
    report: {
      status: 'LOCAL_PRACTICE',
      samples: usable.length,
      coverage,
      excluded,
      independentEvaluation: test.length > 0,
      evaluation,
      alphabet: alphabetCoverage(records, { model, evaluation }),
    },
  };
}

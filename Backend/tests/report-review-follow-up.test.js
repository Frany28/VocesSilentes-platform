import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reportPageSchema, reportStatusSchema } from '../src/modules/reports/reports.validation.js';
import {
  reportTrackingLabel,
  reportTrackingMessage,
} from '../../Frontend/src/features/student/pages/report-tracking-copy.js';

test('se permite iniciar revisión pero se exige un estado conocido', () => {
  assert.deepEqual(reportStatusSchema.parse({ status: 'IN_REVIEW' }), {
    status: 'IN_REVIEW',
    internalComment: '',
  });
  assert.equal(reportPageSchema.parse({ status: 'IN_REVIEW' }).status, 'IN_REVIEW');
  assert.equal(reportStatusSchema.safeParse({ status: 'REVIEWED' }).success, false);
});

test('el estudiante solo recibe mensaje de revisión cuando el estado lo confirma', () => {
  assert.equal(reportTrackingLabel('PENDING'), 'Recibido');
  assert.equal(reportTrackingLabel('IN_REVIEW'), 'En revisión');
  assert.equal(reportTrackingLabel('RESOLVED'), 'Resuelto');
  assert.match(reportTrackingMessage('PENDING'), /pendiente de revisión/i);
  assert.doesNotMatch(reportTrackingMessage('PENDING'), /ya fue tomado en revisión/i);
  assert.match(reportTrackingMessage('IN_REVIEW'), /lo antes posible/i);
  assert.match(reportTrackingMessage('IN_REVIEW'), /no tenemos una fecha/i);
  assert.match(reportTrackingMessage('RESOLVED'), /marcado como resuelto/i);
});

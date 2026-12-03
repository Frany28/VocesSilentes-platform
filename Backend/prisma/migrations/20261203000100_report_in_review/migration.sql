-- Distingue reportes recibidos de casos que un administrador revisó.
-- Conserva las restricciones de resolución y evita inventar un caso resuelto.
BEGIN;
SET LOCAL search_path = vocessilentes, pg_catalog;
ALTER TYPE "ReportStatus" ADD VALUE IF NOT EXISTS 'IN_REVIEW';
ALTER TYPE "AuditOperation" ADD VALUE IF NOT EXISTS 'REPORT_REVIEW_STARTED';
COMMIT;

BEGIN;
SET LOCAL search_path = vocessilentes, pg_catalog;
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_entityType_check";
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_entityType_check" CHECK (
  ("entityType" = 'User' AND operation::text IN
    ('USER_CREATED', 'USER_UPDATED', 'USER_DELETED', 'USER_REGISTERED')) OR
  ("entityType" = 'Report' AND operation::text IN
    ('REPORT_CREATED', 'REPORT_REVIEW_STARTED', 'REPORT_RESOLVED', 'REPORT_REOPENED')) OR
  ("entityType" = 'ReportEvidence' AND operation::text = 'REPORT_EVIDENCE_ATTACHED') OR
  ("entityType" = 'LessonProgress' AND operation::text = 'LESSON_PROGRESS_UPDATED') OR
  ("entityType" = 'ExerciseProgress' AND operation::text = 'EXERCISE_PROGRESS_UPDATED')
);
ALTER TABLE "Report" DROP CONSTRAINT "Report_resolution_check";
ALTER TABLE "Report" ADD CONSTRAINT "Report_resolution_check" CHECK (
  ("status" IN ('PENDING', 'IN_REVIEW') AND "resolvedById" IS NULL AND "resolvedAt" IS NULL)
  OR ("status" = 'RESOLVED' AND "resolvedById" IS NOT NULL AND "resolvedAt" IS NOT NULL)
);
COMMIT;

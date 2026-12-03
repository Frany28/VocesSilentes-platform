-- Distingue reportes recibidos de casos que un administrador revisó.
-- Conserva las restricciones de resolución y evita inventar un caso resuelto.
BEGIN;
SET LOCAL search_path = vocessilentes, pg_catalog;
ALTER TYPE "ReportStatus" ADD VALUE IF NOT EXISTS 'IN_REVIEW';
COMMIT;

BEGIN;
SET LOCAL search_path = vocessilentes, pg_catalog;
ALTER TABLE "Report" DROP CONSTRAINT "Report_resolution_check";
ALTER TABLE "Report" ADD CONSTRAINT "Report_resolution_check" CHECK (
  ("status" IN ('PENDING', 'IN_REVIEW') AND "resolvedById" IS NULL AND "resolvedAt" IS NULL)
  OR ("status" = 'RESOLVED' AND "resolvedById" IS NOT NULL AND "resolvedAt" IS NOT NULL)
);
COMMIT;

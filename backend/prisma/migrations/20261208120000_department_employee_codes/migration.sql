-- Employee IDs become <prefix>-<department code>-<number>, e.g. TM-ENG-001.
ALTER TABLE "company_settings" ALTER COLUMN "employee_code_prefix" SET DEFAULT 'TM';
ALTER TABLE "company_settings" ALTER COLUMN "employee_code_padding" SET DEFAULT 3;

-- Move rows still on the old defaults; a customised prefix is left alone.
UPDATE "company_settings"
SET "employee_code_prefix" = 'TM', "employee_code_padding" = 3
WHERE "employee_code_prefix" = 'TS' AND "employee_code_padding" = 4;

-- The single company-wide counter is replaced by one counter per department.
DELETE FROM "sequences" WHERE "key" = 'employee_code';

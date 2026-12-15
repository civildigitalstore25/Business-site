-- AlterTable
ALTER TABLE "company_settings" ADD COLUMN     "brand_name" TEXT,
ADD COLUMN     "brand_suffix" TEXT,
ADD COLUMN     "services_line" TEXT;

-- CreateTable
CREATE TABLE "offer_letters" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "issue_date" DATE NOT NULL,
    "designation" TEXT NOT NULL,
    "department" TEXT,
    "joining_date" DATE NOT NULL,
    "end_date" DATE,
    "employment_type" "EmploymentType" NOT NULL,
    "work_location" TEXT NOT NULL,
    "working_days" TEXT NOT NULL,
    "notice_period_days" INTEGER NOT NULL,
    "basic" DECIMAL(12,2) NOT NULL,
    "hra" DECIMAL(12,2) NOT NULL,
    "fixed_allowance" DECIMAL(12,2) NOT NULL,
    "bond_applicable" BOOLEAN NOT NULL DEFAULT false,
    "bond_months" INTEGER,
    "bond_amount" DECIMAL(12,2),
    "duties" TEXT NOT NULL,
    "notes" TEXT,
    "created_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offer_letters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payslips" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "period_year" INTEGER NOT NULL,
    "period_month" INTEGER NOT NULL,
    "pay_date" DATE NOT NULL,
    "designation" TEXT NOT NULL,
    "days_in_month" INTEGER NOT NULL,
    "paid_days" DECIMAL(5,1) NOT NULL,
    "lop_days" DECIMAL(5,1) NOT NULL,
    "basic" DECIMAL(12,2) NOT NULL,
    "hra" DECIMAL(12,2) NOT NULL,
    "fixed_allowance" DECIMAL(12,2) NOT NULL,
    "professional_tax" DECIMAL(12,2) NOT NULL,
    "other_deductions" DECIMAL(12,2) NOT NULL,
    "created_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payslips_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "offer_letters_employee_id_created_at_idx" ON "offer_letters"("employee_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "payslips_employee_id_period_year_period_month_key" ON "payslips"("employee_id", "period_year", "period_month");

-- AddForeignKey
ALTER TABLE "offer_letters" ADD CONSTRAINT "offer_letters_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Default letterhead: the company identity used on the offer letter and payslip templates.
UPDATE "company_settings" SET
  "company_name" = 'Tom Scope Digital Marketing Agency',
  "legal_name" = 'Tom Scope Digital Marketing Agency',
  "brand_name" = 'TOM SCOPE',
  "brand_suffix" = 'DIGITAL MARKETING AGENCY',
  "services_line" = 'IT Consulting | Software Development | Digital Marketing',
  "city" = 'Thanjavur',
  "state" = 'Tamil Nadu',
  "postal_code" = NULL,
  "country" = 'India',
  "website" = 'tomscope.com',
  "email" = 'tomscopeteam@gmail.com',
  "phone" = '+91 88074 23228',
  "signatory_name" = 'Authorized Signatory',
  "signatory_designation" = 'Founder',
  "document_footer" = 'This is a system generated document.',
  "default_notice_days" = 10
WHERE "id" = 1;

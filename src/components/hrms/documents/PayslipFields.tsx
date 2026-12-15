"use client";

import { useWatch } from "react-hook-form";
import { FormField } from "@/components/hrms/common/FormField";
import { DOCUMENTS_COPY } from "@/lib/constants/hrms";
import { daysInMonth, formatInr, lastDayOfMonth } from "@/lib/hrms/format";
import type { PayslipFieldsProps } from "@/types/hrms";
import { asNumber, FormSection } from "./FormBits";

const F = DOCUMENTS_COPY.payslip;
const MONTH = /^\d{4}-\d{2}$/;

type AmountName = "lopDays" | "basic" | "hra" | "fixedAllowance" | "professionalTax" | "otherDeductions";

const num = (v: unknown) => (Number.isFinite(v) ? Number(v) : 0);

export function PayslipFields({ register, control, errors, setValue }: PayslipFieldsProps) {
  const [month, lop, basic, hra, fixed, pt, other] = useWatch({
    control,
    name: ["month", "lopDays", "basic", "hra", "fixedAllowance", "professionalTax", "otherDeductions"],
  });
  const days = MONTH.test(month) ? daysInMonth(month) : 30;
  const paid = Math.max(0, days - num(lop));
  // Rounded per line, as the API does, so the preview matches the payslip.
  const earned = [basic, hra, fixed].reduce<number>((acc, v) => acc + Math.round((num(v) * paid * 100) / days) / 100, 0);
  const net = earned - num(pt) - num(other);

  const amount = (name: AmountName, label: string, step = "0.01") => (
    <FormField
      id={name}
      label={label}
      type="number"
      inputMode="decimal"
      min={0}
      step={step}
      error={errors[name]?.message}
      registration={register(name, asNumber)}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id="month"
          label={F.month}
          type="month"
          error={errors.month?.message}
          registration={register("month", {
            onChange: (e: { target: { value: string } }) => {
              if (MONTH.test(e.target.value)) setValue("payDate", lastDayOfMonth(e.target.value));
            },
          })}
        />
        <FormField id="payDate" label={F.payDate} type="date" error={errors.payDate?.message} registration={register("payDate")} />
        {amount("lopDays", F.lopDays, "0.5")}
      </div>

      <FormSection title={F.sections.earnings}>
        {amount("basic", F.basic)}
        {amount("hra", F.hra)}
        {amount("fixedAllowance", F.fixedAllowance)}
      </FormSection>

      <FormSection title={F.sections.deductions}>
        {amount("professionalTax", F.professionalTax)}
        {amount("otherDeductions", F.otherDeductions)}
      </FormSection>

      <p className="rounded-lg bg-muted px-3 py-2.5 text-sm font-medium text-navy tabular-nums" aria-live="polite">
        {F.preview(paid, days, formatInr(net))}
      </p>
    </div>
  );
}

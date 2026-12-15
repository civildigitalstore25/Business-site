"use client";

import { Controller, useWatch } from "react-hook-form";
import { FormField } from "@/components/hrms/common/FormField";
import { SelectField } from "@/components/hrms/common/SelectField";
import { DOCUMENTS_COPY, EMPLOYMENT_TYPE_LABELS } from "@/lib/constants/hrms";
import { formatInr } from "@/lib/hrms/format";
import type { OfferLetterFieldsProps, OfferLetterInput } from "@/types/hrms";
import { asNumber, FormSection, TextAreaField } from "./FormBits";

const F = DOCUMENTS_COPY.offer;
const TYPE_OPTIONS = Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => ({ value, label }));
/** Fixed-term arrangements print an end date. */
const HAS_END_DATE = new Set(["INTERN", "CONTRACT", "CONSULTANT"]);
const MONTHS_PER_YEAR = 12;

type TextName = "issueDate" | "designation" | "department" | "joiningDate" | "endDate" | "workLocation" | "workingDays";
type NumberName = "noticePeriodDays" | "basic" | "hra" | "fixedAllowance" | "bondMonths" | "bondAmount";

export function OfferLetterFields({ register, control, errors }: OfferLetterFieldsProps) {
  const [type, basic, hra, fixed, bond] = useWatch({
    control,
    name: ["employmentType", "basic", "hra", "fixedAllowance", "bondApplicable"],
  });
  const monthly = [basic, hra, fixed].reduce<number>((acc, v) => acc + (Number.isFinite(v) ? Number(v) : 0), 0);

  const text = (name: TextName, label: string, type = "text", hint?: string) => (
    <FormField id={name} label={label} type={type} hint={hint} error={errors[name]?.message} registration={register(name)} />
  );
  const number = (name: NumberName, label: string, step = "0.01") => (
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
      <FormSection title={F.sections.role}>
        {text("issueDate", F.issueDate, "date")}
        <Controller
          name="employmentType"
          control={control}
          render={({ field }) => (
            <SelectField
              id="employmentType"
              label={F.employmentType}
              value={field.value}
              onChange={(v) => field.onChange(v as OfferLetterInput["employmentType"])}
              options={TYPE_OPTIONS}
              error={errors.employmentType?.message}
            />
          )}
        />
        <div className="sm:col-span-2">{text("designation", F.designation, "text", F.designationHint)}</div>
        {text("department", F.department)}
        {text("joiningDate", F.joiningDate, "date")}
        {HAS_END_DATE.has(type) ? text("endDate", F.endDate, "date", F.endDateHint) : null}
        {text("workLocation", F.workLocation)}
        {text("workingDays", F.workingDays)}
        {number("noticePeriodDays", F.noticePeriodDays, "1")}
      </FormSection>

      <FormSection title={F.sections.pay}>
        {number("basic", type === "INTERN" ? F.stipend : F.basic)}
        {number("hra", F.hra)}
        {number("fixedAllowance", F.fixedAllowance)}
        <p className="self-end rounded-lg bg-muted px-3 py-2.5 text-sm font-medium text-navy tabular-nums">
          {F.total(formatInr(monthly), formatInr(monthly * MONTHS_PER_YEAR))}
        </p>
      </FormSection>

      <FormSection title={F.sections.bond}>
        <label className="flex items-center gap-3 rounded-lg border border-border-light p-3 sm:col-span-2">
          <input type="checkbox" className="size-4 accent-sky" {...register("bondApplicable")} />
          <span className="text-sm font-medium text-navy">{F.bondApplicable}</span>
        </label>
        {bond ? (
          <>
            {number("bondMonths", F.bondMonths, "1")}
            {number("bondAmount", F.bondAmount)}
          </>
        ) : null}
      </FormSection>

      <FormSection title={F.sections.text}>
        <TextAreaField id="duties" label={F.duties} rows={3} error={errors.duties?.message} registration={register("duties")} />
        <TextAreaField
          id="notes"
          label={F.notes}
          hint={F.notesHint}
          rows={2}
          error={errors.notes?.message}
          registration={register("notes")}
        />
      </FormSection>
    </div>
  );
}

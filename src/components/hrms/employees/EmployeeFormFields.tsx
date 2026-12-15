"use client";

import { Controller } from "react-hook-form";
import { FormField } from "@/components/hrms/common/FormField";
import { SelectField } from "@/components/hrms/common/SelectField";
import {
  EMPLOYEES_COPY,
  EMPLOYMENT_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  GENDER_LABELS,
  WORK_ARRANGEMENT_LABELS,
} from "@/lib/constants/hrms";
import type { CreateEmployeeInput, EmployeeFormFieldsProps, OptionItem, SelectOption } from "@/types/hrms";

const F = EMPLOYEES_COPY.form;

const fromLabels = (map: Record<string, string>): SelectOption[] =>
  Object.entries(map).map(([value, label]) => ({ value, label }));
const fromItems = (items: OptionItem[] = []): SelectOption[] => items.map((i) => ({ value: i.id, label: i.label }));

type SelectName = Exclude<
  keyof CreateEmployeeInput,
  "firstName" | "lastName" | "companyEmail" | "personalEmail" | "mobile" | "dateOfBirth" | "joiningDate" | "workLocation" | "createLogin"
>;

export function EmployeeFormFields({ isCreate, register, control, errors, options }: EmployeeFormFieldsProps) {
  const select = (name: SelectName, label: string, opts: SelectOption[], optional = true) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <SelectField
          id={name}
          label={label}
          value={field.value ?? ""}
          onChange={field.onChange}
          options={opts}
          noneLabel={optional ? EMPLOYEES_COPY.none : undefined}
          error={errors[name]?.message}
        />
      )}
    />
  );
  const text = (name: keyof CreateEmployeeInput, label: string, type = "text") => (
    <FormField id={name} label={label} type={type} error={errors[name]?.message} registration={register(name)} />
  );

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold text-navy">{F.sectionPersonal}</legend>
        {text("firstName", F.firstName)}
        {text("lastName", F.lastName)}
        {text("companyEmail", F.companyEmail, "email")}
        {text("personalEmail", F.personalEmail, "email")}
        {text("mobile", F.mobile, "tel")}
        {select("gender", F.gender, fromLabels(GENDER_LABELS))}
        {text("dateOfBirth", F.dateOfBirth, "date")}
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold text-navy">{F.sectionJob}</legend>
        {select("departmentId", F.department, fromItems(options?.departments))}
        {select("designationId", F.designation, fromItems(options?.designations))}
        {select("reportingManagerId", F.manager, fromItems(options?.managers))}
        {text("joiningDate", F.joiningDate, "date")}
        {select("employmentType", F.employmentType, fromLabels(EMPLOYMENT_TYPE_LABELS), false)}
        {select("status", F.status, fromLabels(EMPLOYMENT_STATUS_LABELS), false)}
        {select("workArrangement", F.workArrangement, fromLabels(WORK_ARRANGEMENT_LABELS), false)}
        {text("workLocation", F.workLocation)}
      </fieldset>

      {isCreate ? (
        <label className="flex items-start gap-3 rounded-lg border border-border-light p-3">
          <input type="checkbox" className="mt-0.5 size-4 accent-sky" {...register("createLogin")} />
          <span>
            <span className="block text-sm font-medium text-navy">{F.createLogin}</span>
            <span className="block text-xs text-muted-foreground">{F.createLoginHint}</span>
          </span>
        </label>
      ) : null}
    </div>
  );
}

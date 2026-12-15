"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { SelectFieldProps } from "@/types/hrms";

const NONE = "__none__";

/** Labelled select for forms. "" means "not set" and is shown as the none option. */
export function SelectField({ id, label, value, onChange, options, noneLabel, error, disabled, className }: SelectFieldProps) {
  const items = noneLabel ? [{ value: NONE, label: noneLabel }, ...options] : [...options];
  const current = value === "" && noneLabel ? NONE : value;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={items}
        value={current || null}
        onValueChange={(next) => onChange(!next || next === NONE ? "" : String(next))}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className="h-10 w-full"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

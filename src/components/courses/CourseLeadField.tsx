import { cn } from "@/lib/utils";
import type { CourseLeadFieldProps } from "@/types/courses";

export function CourseLeadField({
  id,
  label,
  required,
  error,
  hint,
  children,
  className,
}: CourseLeadFieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="block text-sm font-semibold text-navy">
          {label}
          {required ? (
            <span className="text-red-600 ml-1" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="text-xs font-normal text-slate-400 ml-1.5">(Optional)</span>
          )}
        </label>
        {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

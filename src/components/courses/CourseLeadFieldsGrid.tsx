import { cn } from "@/lib/utils";
import {
  COURSE_SELECT_OPTIONS,
  EXPERIENCE_OPTIONS,
  LEARNING_MODE_OPTIONS,
  QUALIFICATION_OPTIONS,
} from "@/lib/constants/courses";
import { CourseLeadField } from "@/components/courses/CourseLeadField";
import type { CourseLeadErrors, CourseLeadFormValues } from "@/types/courses";

const INPUT_BASE =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky/20 focus:border-sky transition-colors";

export function CourseLeadFieldsGrid({
  values,
  errors,
  onUpdate,
}: {
  values: CourseLeadFormValues;
  errors: CourseLeadErrors;
  onUpdate: <K extends keyof CourseLeadFormValues>(
    field: K,
    value: CourseLeadFormValues[K]
  ) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CourseLeadField id="lead-full-name" label="Full Name" required error={errors.fullName}>
          <input
            id="lead-full-name"
            type="text"
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "lead-full-name-error" : undefined}
            placeholder="Enter your full name"
            value={values.fullName}
            onChange={(e) => onUpdate("fullName", e.target.value)}
            className={cn(INPUT_BASE, errors.fullName ? "border-red-500" : "border-border-light")}
          />
        </CourseLeadField>

        <CourseLeadField id="lead-email" label="Email Address" required error={errors.email}>
          <input
            id="lead-email"
            type="email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "lead-email-error" : undefined}
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => onUpdate("email", e.target.value)}
            className={cn(INPUT_BASE, errors.email ? "border-red-500" : "border-border-light")}
          />
        </CourseLeadField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CourseLeadField
          id="lead-mobile"
          label="Mobile Number"
          required
          hint="10-digit Indian mobile"
          error={errors.mobileNumber}
        >
          <input
            id="lead-mobile"
            type="tel"
            inputMode="tel"
            required
            aria-invalid={Boolean(errors.mobileNumber)}
            aria-describedby={errors.mobileNumber ? "lead-mobile-error" : undefined}
            placeholder="+91 98765 43210"
            value={values.mobileNumber}
            onChange={(e) => onUpdate("mobileNumber", e.target.value)}
            className={cn(INPUT_BASE, errors.mobileNumber ? "border-red-500" : "border-border-light")}
          />
        </CourseLeadField>

        <CourseLeadField id="lead-whatsapp" label="WhatsApp Number" error={errors.whatsappNumber}>
          <input
            id="lead-whatsapp"
            type="tel"
            inputMode="tel"
            aria-invalid={Boolean(errors.whatsappNumber)}
            aria-describedby={errors.whatsappNumber ? "lead-whatsapp-error" : undefined}
            placeholder="Same or alternate WhatsApp"
            value={values.whatsappNumber}
            onChange={(e) => onUpdate("whatsappNumber", e.target.value)}
            className={cn(INPUT_BASE, errors.whatsappNumber ? "border-red-500" : "border-border-light")}
          />
        </CourseLeadField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CourseLeadField id="lead-course" label="Course Selection" required error={errors.courseSelection}>
          <select
            id="lead-course"
            required
            aria-invalid={Boolean(errors.courseSelection)}
            aria-describedby={errors.courseSelection ? "lead-course-error" : undefined}
            value={values.courseSelection}
            onChange={(e) =>
              onUpdate("courseSelection", e.target.value as CourseLeadFormValues["courseSelection"])
            }
            className={cn(INPUT_BASE, errors.courseSelection ? "border-red-500" : "border-border-light")}
          >
            <option value="">Select a course program</option>
            {COURSE_SELECT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </CourseLeadField>

        <CourseLeadField id="lead-qualification" label="Current Education / Qualification" error={errors.qualification}>
          <select
            id="lead-qualification"
            value={values.qualification}
            onChange={(e) =>
              onUpdate("qualification", e.target.value as CourseLeadFormValues["qualification"])
            }
            className={cn(INPUT_BASE, "border-border-light")}
          >
            <option value="">Select qualification</option>
            {QUALIFICATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </CourseLeadField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CourseLeadField id="lead-experience" label="Programming Experience" error={errors.programmingExperience}>
          <select
            id="lead-experience"
            value={values.programmingExperience}
            onChange={(e) =>
              onUpdate(
                "programmingExperience",
                e.target.value as CourseLeadFormValues["programmingExperience"]
              )
            }
            className={cn(INPUT_BASE, "border-border-light")}
          >
            <option value="">Select experience level</option>
            {EXPERIENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </CourseLeadField>

        <CourseLeadField id="lead-mode" label="Preferred Learning Mode" error={errors.preferredMode}>
          <select
            id="lead-mode"
            value={values.preferredMode}
            onChange={(e) =>
              onUpdate("preferredMode", e.target.value as CourseLeadFormValues["preferredMode"])
            }
            className={cn(INPUT_BASE, "border-border-light")}
          >
            <option value="">Select learning mode</option>
            {LEARNING_MODE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </CourseLeadField>
      </div>

      <CourseLeadField id="lead-message" label="Additional Message" error={errors.additionalMessage}>
        <textarea
          id="lead-message"
          rows={3}
          placeholder="Share your questions, preferred batch timing, or learning goals..."
          value={values.additionalMessage}
          onChange={(e) => onUpdate("additionalMessage", e.target.value)}
          className={cn(INPUT_BASE, "border-border-light resize-none")}
        />
      </CourseLeadField>
    </>
  );
}

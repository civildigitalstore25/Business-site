"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import { FRAMER_VIEWPORT } from "@/lib/constants/animations";
import { submitCourseLead } from "@/lib/services/course-leads";
import { normalizeIndianMobile, validateCourseLeadForm } from "@/lib/validation/course-lead";
import { CourseLeadSidebar } from "@/components/courses/CourseLeadSidebar";
import { CourseLeadSuccess } from "@/components/courses/CourseLeadSuccess";
import { CourseLeadFieldsGrid } from "@/components/courses/CourseLeadFieldsGrid";
import type {
  CourseLeadErrors,
  CourseLeadFormSectionProps,
  CourseLeadFormValues,
  CourseLeadSubmitResult,
} from "@/types/courses";

const INITIAL_VALUES: CourseLeadFormValues = {
  fullName: "",
  mobileNumber: "",
  whatsappNumber: "",
  email: "",
  qualification: "",
  courseSelection: "",
  programmingExperience: "",
  preferredMode: "",
  additionalMessage: "",
  consent: false,
};

export function CourseLeadFormSection({ selectedCourse, onCourseChange }: CourseLeadFormSectionProps) {
  const [values, setValues] = useState<CourseLeadFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CourseLeadErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<CourseLeadSubmitResult | null>(null);
  const submitLockRef = useRef(false);

  const mergedValues: CourseLeadFormValues = { ...values, courseSelection: selectedCourse };

  const updateField = <K extends keyof CourseLeadFormValues>(field: K, value: CourseLeadFormValues[K]) => {
    if (field === "courseSelection") {
      onCourseChange(value as CourseLeadFormValues["courseSelection"]);
    } else {
      setValues((prev) => ({ ...prev, [field]: value }));
    }
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (submitResult && submitResult.status !== "success") setSubmitResult(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validationErrors = validateCourseLeadForm(mergedValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const result = await submitCourseLead({
        fullName: mergedValues.fullName.trim(),
        mobileNumber: normalizeIndianMobile(mergedValues.mobileNumber),
        whatsappNumber: mergedValues.whatsappNumber.trim()
          ? normalizeIndianMobile(mergedValues.whatsappNumber)
          : undefined,
        email: mergedValues.email.trim(),
        qualification: mergedValues.qualification || undefined,
        courseSelection: mergedValues.courseSelection as Exclude<CourseLeadFormValues["courseSelection"], "">,
        programmingExperience: mergedValues.programmingExperience || undefined,
        preferredMode: mergedValues.preferredMode || undefined,
        additionalMessage: mergedValues.additionalMessage.trim() || undefined,
        consent: true,
        submittedAt: new Date().toISOString(),
        source: "full-stack-course-landing-page",
      });
      setSubmitResult(result);
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  return (
    <section id="enroll-form" className="scroll-mt-24 bg-navy text-white py-14 sm:py-20 relative overflow-hidden">
      <div aria-hidden className="absolute -top-28 -right-24 w-96 h-96 rounded-full bg-sky/15 blur-3xl pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <CourseLeadSidebar />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={FRAMER_VIEWPORT}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7 bg-white text-navy rounded-2xl border border-border-light p-6 sm:p-8 shadow-2xl"
          >
            {submitResult?.status === "success" ? (
              <CourseLeadSuccess
                message={submitResult.message}
                selectedCourse={mergedValues.courseSelection}
                onReset={() => {
                  setValues(INITIAL_VALUES);
                  onCourseChange("");
                  setErrors({});
                  setSubmitResult(null);
                }}
              />
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <CourseLeadFieldsGrid values={mergedValues} errors={errors} onUpdate={updateField} />

                <div>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      id="lead-consent"
                      type="checkbox"
                      checked={mergedValues.consent}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? "lead-consent-error" : undefined}
                      onChange={(e) => updateField("consent", e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky focus:ring-sky"
                    />
                    <span className="text-xs sm:text-sm text-charcoal leading-snug">
                      I agree to be contacted by the company regarding course details.{" "}
                      <span className="text-red-600" aria-hidden="true">*</span>
                    </span>
                  </label>
                  {errors.consent && (
                    <p id="lead-consent-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.consent}
                    </p>
                  )}
                </div>

                {submitResult?.status === "unconfigured" && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900"
                  >
                    <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Backend Lead API Not Configured</p>
                      <p className="mt-0.5 text-amber-800">{submitResult.message}</p>
                    </div>
                  </div>
                )}

                {submitResult?.status === "error" && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700">
                    {submitResult.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-sky w-full inline-flex items-center justify-center gap-2 text-sm sm:text-base py-3 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Submitting Registration...
                    </>
                  ) : (
                    <>
                      Submit Course Registration
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

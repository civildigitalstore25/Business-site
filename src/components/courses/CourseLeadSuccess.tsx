import { CheckCircle2 } from "lucide-react";
import type { CourseLeadSuccessProps } from "@/types/courses";

export function CourseLeadSuccess({
  message,
  selectedCourse,
  onReset,
}: CourseLeadSuccessProps) {
  return (
    <div className="py-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
        <CheckCircle2 size={28} className="text-emerald-600" />
      </div>
      <h3 className="text-2xl font-bold text-navy">Registration Received</h3>
      <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
        {message}
      </p>
      {selectedCourse && (
        <div className="inline-block rounded-xl bg-off-white border border-border-light px-4 py-3 text-xs text-charcoal">
          Selected Track: <strong className="text-navy">{selectedCourse}</strong>
        </div>
      )}
      <div className="pt-2">
        <button
          type="button"
          onClick={onReset}
          className="btn-outline text-sm cursor-pointer"
        >
          Submit Another Inquiry
        </button>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Mail, Phone, ShieldCheck } from "lucide-react";
import { CONTACT } from "@/lib/constants";
import { COURSE_PAGE_COPY } from "@/lib/constants/courses";
import { FRAMER_VIEWPORT } from "@/lib/constants/animations";

export function CourseLeadSidebar() {
  const { leadForm } = COURSE_PAGE_COPY;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={FRAMER_VIEWPORT}
      transition={{ duration: 0.45 }}
      className="lg:col-span-5 space-y-6"
    >
      <div>
        <p className="text-sky-light text-xs font-bold uppercase tracking-widest mb-3">
          {leadForm.eyebrow}
        </p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
          {leadForm.heading}
        </h2>
        <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
          {leadForm.description}
        </p>
      </div>

      <div className="rounded-2xl bg-white/5 border border-slate-700/80 p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          What Happens Next
        </h3>
        <ul className="space-y-3 text-sm text-slate-300">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 size={16} className="text-sky-light shrink-0 mt-0.5" />
            <span>We review your learning goals and track preference.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 size={16} className="text-sky-light shrink-0 mt-0.5" />
            <span>Our team shares batch schedules, syllabus guidance, and fee details.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck size={16} className="text-sky-light shrink-0 mt-0.5" />
            <span>Your contact details are used solely to assist with your course inquiry.</span>
          </li>
        </ul>
      </div>

      <div className="space-y-2.5 text-sm text-slate-300 pt-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Direct Contact
        </p>
        <a
          href={`mailto:${CONTACT.email}`}
          className="flex items-center gap-2.5 hover:text-sky-light transition-colors"
        >
          <Mail size={15} className="text-sky-light shrink-0" />
          <span>{CONTACT.email}</span>
        </a>
        <div className="flex items-center gap-2.5">
          <Phone size={15} className="text-sky-light shrink-0" />
          <span>{CONTACT.phone}</span>
        </div>
      </div>
    </motion.div>
  );
}

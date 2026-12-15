import { DOCUMENT_TEXT } from "@/lib/constants/hrms";
import { formatInr, formatLongMonth, formatSlashDate } from "@/lib/hrms/format";
import type { PayslipViewProps } from "@/types/hrms";
import { DocumentSheet } from "./DocumentSheet";

const T = DOCUMENT_TEXT.payslip;
const head = "px-[2.5mm] py-[2.5mm] text-[9pt] font-bold";
const cell = "px-[2.5mm] py-[2.2mm]";

export function PayslipView({ payslip: p }: PayslipViewProps) {
  const period = formatLongMonth(p.month);
  const summary: Array<[string, string]> = [
    [T.fields.name, p.employee.fullName],
    [T.fields.designation, p.designation || "—"],
    [T.fields.id, p.employee.employeeCode],
    [T.fields.joining, formatSlashDate(p.employee.joiningDate)],
    [T.fields.period, period],
    [T.fields.payDate, formatSlashDate(p.payDate)],
  ];
  const rows = Array.from({ length: Math.max(p.earnings.length, p.deductions.length) }, (_, i) => ({
    earning: p.earnings[i],
    deduction: p.deductions[i],
  }));

  return (
    <DocumentSheet company={p.company}>
      <div className="flex items-end justify-between border-b border-doc-line pb-[4mm]">
        <h1 className="text-[17pt] font-bold tracking-[0.25em]">{T.heading}</h1>
        <div className="text-right">
          <p className="text-[9.5pt] text-doc-muted">{T.periodLabel}</p>
          <p className="text-[13pt] font-bold text-doc-red">{period}</p>
        </div>
      </div>

      <h2 className="mt-[7mm] text-[9pt] font-bold tracking-[0.15em]">{T.summary}</h2>
      <div className="mt-[3mm] grid grid-cols-[1fr_80mm] gap-[6mm]">
        <dl className="grid grid-cols-[33mm_1fr] gap-y-[2.2mm]">
          {summary.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-doc-muted">{label}</dt>
              <dd>: {value}</dd>
            </div>
          ))}
        </dl>
        <div className="self-start border border-doc-line">
          <div className="border-l-[1.2mm] border-doc-red bg-doc-pink px-[4mm] py-[4mm]">
            <p className="text-[19pt] font-bold tabular-nums">{formatInr(p.netPay)}</p>
            <p className="text-doc-muted">{T.netPay}</p>
          </div>
          <dl className="grid grid-cols-[1fr_1fr] gap-y-[1mm] border-t border-dotted border-doc-muted px-[4mm] py-[3mm]">
            <dt className="text-doc-muted">{T.paidDays}</dt>
            <dd className="tabular-nums">: {p.paidDays}</dd>
            <dt className="text-doc-muted">{T.lopDays}</dt>
            <dd className="tabular-nums">: {p.lopDays}</dd>
          </dl>
        </div>
      </div>

      <table className="mt-[10mm] w-full border-collapse text-[10pt] tabular-nums">
        <thead>
          <tr className="border-b border-dotted border-doc-muted">
            <th scope="col" className={`${head} text-left`}>{T.earnings}</th>
            <th scope="col" className={`${head} text-right`}>{T.amount}</th>
            <th scope="col" className={`${head} text-right`}>{T.ytd}</th>
            <th scope="col" className={`${head} pl-[5mm] text-left`}>{T.deductions}</th>
            <th scope="col" className={`${head} text-right`}>{T.amount}</th>
            <th scope="col" className={`${head} text-right`}>{T.ytd}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ earning, deduction }, i) => (
            <tr key={i}>
              <td className={cell}>{earning?.label}</td>
              <td className={`${cell} text-right font-bold`}>{earning ? formatInr(earning.amount) : null}</td>
              <td className={`${cell} text-right text-doc-muted`}>{earning ? formatInr(earning.ytd) : null}</td>
              <td className={`${cell} pl-[5mm]`}>{deduction?.label}</td>
              <td className={`${cell} text-right font-bold`}>{deduction ? formatInr(deduction.amount) : null}</td>
              <td className={`${cell} text-right text-doc-muted`}>{deduction ? formatInr(deduction.ytd) : null}</td>
            </tr>
          ))}
          <tr className="bg-doc-shade font-bold">
            <td className={cell}>{T.gross}</td>
            <td className={`${cell} text-right`}>{formatInr(p.grossEarnings)}</td>
            <td className={`${cell} text-right text-doc-muted`}>{formatInr(p.grossYtd)}</td>
            <td className={`${cell} pl-[5mm]`}>{T.totalDeductions}</td>
            <td className={`${cell} text-right`}>{formatInr(p.totalDeductions)}</td>
            <td className={cell} />
          </tr>
        </tbody>
      </table>

      <div className="mt-[9mm] grid grid-cols-[1fr_55mm] items-stretch">
        <div className="px-[4mm] py-[3mm]">
          <p className="font-bold">{T.netPayable}</p>
          <p className="text-[9pt] text-doc-muted">{T.netFormula}</p>
        </div>
        <p className="flex items-center justify-end bg-doc-pink px-[4mm] text-[11pt] font-bold tabular-nums">
          {formatInr(p.netPay)}
        </p>
      </div>

      {p.company.documentFooter ? (
        <p className="mt-[8mm] text-center text-[9pt] text-doc-muted italic">{p.company.documentFooter}</p>
      ) : null}
    </DocumentSheet>
  );
}

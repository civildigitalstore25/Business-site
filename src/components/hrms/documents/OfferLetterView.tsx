import {
  DOCUMENT_TEXT,
  EMPLOYMENT_TYPE_LABELS,
  labelFor,
} from "@/lib/constants/hrms";
import { formatInr, formatLetterDate } from "@/lib/hrms/format";
import type { OfferLetterViewProps } from "@/types/hrms";
import { DocumentSheet } from "./DocumentSheet";
import { OfferLetterConditions } from "./OfferLetterConditions";

const T = DOCUMENT_TEXT.offer;
const cell = "border border-doc-line px-[3mm] py-[1.1mm]";

const sectionTitle = "mt-[4mm] mb-[1.5mm] text-[11.5pt] font-bold text-doc-red";

export function OfferLetterView({ letter }: OfferLetterViewProps) {
  const { employee, company } = letter;
  const internship = letter.employmentType === "INTERN";
  const terms: Array<[string, string]> = [
    [T.terms.designation, letter.designation],
    ...(letter.department
      ? ([[T.terms.department, letter.department]] as Array<[string, string]>)
      : []),
    [T.terms.joiningDate, formatLetterDate(letter.joiningDate)],
    ...(letter.endDate
      ? ([[T.terms.endDate, formatLetterDate(letter.endDate)]] as Array<
          [string, string]
        >)
      : []),
    [T.terms.workLocation, letter.workLocation],
    [
      T.terms.employmentType,
      labelFor(EMPLOYMENT_TYPE_LABELS, letter.employmentType),
    ],
    [T.terms.workingDays, letter.workingDays],
    [T.terms.noticePeriod, T.days(letter.noticePeriodDays)],
    ...(letter.bondApplicable && letter.bondMonths
      ? ([[T.terms.bond, T.months(letter.bondMonths)]] as Array<
          [string, string]
        >)
      : []),
  ];
  const components: Array<[string, number]> = [
    [internship ? T.components.stipend : T.components.basic, letter.basic],
    [T.components.hra, letter.hra],
    [T.components.fixedAllowance, letter.fixedAllowance],
  ].filter(([, amount], i) => i === 0 || Number(amount) > 0) as Array<
    [string, number]
  >;

  return (
    <DocumentSheet company={company}>
      <h1 className="text-center text-[15pt] font-bold tracking-[0.35em]">
        {T.heading}
      </h1>
      <p className="mt-[4mm] text-right">
        <span className="font-bold">{T.date}</span>{" "}
        {formatLetterDate(letter.issueDate)}
      </p>

      <div className="mt-[4mm] leading-snug">
        <p>{T.to}</p>
        <p className="font-bold">{employee.fullName}</p>
        <p>
          {T.employeeId} {employee.employeeCode}
        </p>
      </div>

      <p className="mt-[4mm] font-bold text-doc-red">
        {T.subject(T.subjectKind(internship), letter.designation)}
      </p>
      <p className="mt-[3mm]">{T.salutation(employee.firstName)}</p>
      <p className="mt-[2.5mm] leading-normal">
        {T.intro(
          letter.designation,
          company.companyName,
          company.location?.split(",")[0] ?? null,
          T.team(letter.department),
        )}
      </p>

      <h2 className={sectionTitle}>{T.termsTitle}</h2>
      <table className="w-full border-collapse break-inside-avoid text-[10pt]">
        <tbody>
          {terms.map(([label, value]) => (
            <tr key={label}>
              <th
                scope="row"
                className={`${cell} w-[38%] bg-doc-shade text-left font-bold`}
              >
                {label}
              </th>
              <td className={cell}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="break-inside-avoid">
        <h2 className={sectionTitle}>{T.compensationTitle}</h2>
        <p className="mb-[2mm]">{T.compensationIntro}</p>
        <table className="w-full border-collapse text-[10pt]">
          <thead>
            <tr className="bg-doc-ink text-white">
              <th
                scope="col"
                className={`${cell} w-[8%] border-doc-ink text-left`}
              >
                {T.table.index}
              </th>
              <th scope="col" className={`${cell} border-doc-ink text-left`}>
                {T.table.component}
              </th>
              <th
                scope="col"
                className={`${cell} w-[36%] border-doc-ink text-right`}
              >
                {T.table.monthly}
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {components.map(([label, amount], i) => (
              <tr key={label}>
                <td className={cell}>{i + 1}</td>
                <td className={cell}>{label}</td>
                <td className={`${cell} text-right`}>
                  {formatInr(amount, true)}
                </td>
              </tr>
            ))}
            <tr className="bg-doc-pink font-bold">
              <td className={cell} />
              <td className={cell}>{T.monthlyTotal}</td>
              <td className={`${cell} text-right`}>
                {formatInr(letter.monthlyTotal, true)}
              </td>
            </tr>
            <tr className="bg-doc-shade font-bold">
              <td className={cell} />
              <td className={cell}>{T.annualTotal}</td>
              <td className={`${cell} text-right`}>
                {formatInr(letter.annualTotal, true)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <OfferLetterConditions letter={letter} />
    </DocumentSheet>
  );
}

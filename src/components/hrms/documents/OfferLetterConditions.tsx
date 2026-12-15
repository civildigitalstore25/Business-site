import { DOCUMENT_TEXT } from "@/lib/constants/hrms";
import { formatInr } from "@/lib/hrms/format";
import type { OfferLetterViewProps } from "@/types/hrms";

const T = DOCUMENT_TEXT.offer;
const C = T.conditions;

/** Numbered general conditions and the signature block of an offer letter. */
export function OfferLetterConditions({ letter }: OfferLetterViewProps) {
  const { company, employee } = letter;
  const conditions: Array<[string, string]> = [
    [C.duties, letter.duties],
    [C.notice, C.noticeBody(T.days(letter.noticePeriodDays))],
    ...(letter.bondApplicable && letter.bondMonths
      ? ([
          [
            C.bond,
            C.bondBody(T.months(letter.bondMonths), letter.bondAmount ? formatInr(letter.bondAmount, true) : null),
          ],
        ] as Array<[string, string]>)
      : []),
    [C.confidentiality, C.confidentialityBody],
    [C.ip, C.ipBody(company.companyName)],
    [C.conduct, C.conductBody],
    ...(letter.notes ? ([[C.notes, letter.notes]] as Array<[string, string]>) : []),
  ];

  return (
    <>
      <ol className="flex flex-col gap-[1.5mm]">
        {conditions.map(([title, body], i) => (
          // The heading travels with the first clause so it never ends a page alone.
          <li key={title} className="break-inside-avoid leading-normal">
            {i === 0 ? <h2 className="mt-[4mm] mb-[1.5mm] text-[11.5pt] font-bold text-doc-red">{T.conditionsTitle}</h2> : null}
            <div className="flex gap-[3mm]">
              <span className="w-[4mm] shrink-0 font-bold text-doc-red">{i + 1}.</span>
              <p className="whitespace-pre-line">
                <span className="font-bold">{title}</span> {body}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="break-inside-avoid">
        <p className="mt-[5mm] leading-relaxed">{T.closing(company.brandName.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()))}</p>
        <p className="mt-[3mm]">{T.sincerely}</p>
        <div className="mt-[3mm] grid grid-cols-2 gap-[8mm]">
          <div>
            <p className="font-bold">{T.forCompany(company.companyName)}</p>
            <div className="mt-[14mm] border-t-2 border-doc-ink pt-[1.5mm]">
              <p className="font-bold">{company.signatoryName}</p>
              {company.signatoryDesignation ? <p className="text-doc-muted">{company.signatoryDesignation}</p> : null}
            </div>
          </div>
          <div>
            <p className="font-bold">{T.acceptedBy}</p>
            <div className="mt-[14mm] border-t-2 border-doc-ink pt-[1.5mm]">
              <p className="font-bold">{employee.fullName}</p>
              <p className="text-doc-muted">{T.acceptDate}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

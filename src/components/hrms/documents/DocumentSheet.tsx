import Image from "next/image";
import { DOCUMENT_TEXT } from "@/lib/constants/hrms";
import type { DocumentSheetProps, LetterheadProps } from "@/types/hrms";

const LOGO_SRC = "/logo.jpg";
const LOGO_SIZE = 64;

function Letterhead({ company }: LetterheadProps) {
  return (
    <div className="flex items-center gap-[5mm]">
      <Image src={LOGO_SRC} alt={DOCUMENT_TEXT.logoAlt} width={LOGO_SIZE} height={LOGO_SIZE} className="size-[19mm] object-contain" priority />
      <div className="leading-tight">
        <p className="font-bold">
          <span className="text-[22pt] text-doc-red">{company.brandName}</span>
          {company.brandSuffix ? <span className="ml-2 text-[12.5pt] text-doc-ink">{company.brandSuffix}</span> : null}
        </p>
        {company.servicesLine ? <p className="text-[9pt] text-doc-muted">{company.servicesLine}</p> : null}
        {company.address ? <p className="text-[9pt] text-doc-muted">{company.address}</p> : null}
      </div>
    </div>
  );
}

function FooterLine({ company }: LetterheadProps) {
  const rest = [company.email, company.phone, company.location].filter(Boolean);
  return (
    <p className="border-t-2 border-doc-ink pt-[2mm] text-center text-[8.5pt] text-doc-muted">
      {company.website ? <span className="font-bold text-doc-red">{company.website}</span> : null}
      {rest.map((part) => (
        <span key={part}>
          <span className="mx-[2.5mm]">|</span>
          {part}
        </span>
      ))}
    </p>
  );
}

/**
 * One A4 sheet with the company letterhead and footer. On screen it is a single
 * page preview; when printed, the header and footer are fixed so the browser
 * repeats them on every page, and the table spacers keep body text clear of them.
 */
export function DocumentSheet({ company, children }: DocumentSheetProps) {
  return (
    <article className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white font-document text-[10.5pt] text-doc-ink shadow-lg print:min-h-0 print:shadow-none">
      <header className="bg-white px-[18mm] pt-[12mm] print:fixed print:inset-x-0 print:top-0">
        <Letterhead company={company} />
        <div className="mt-[7mm] h-[1mm] bg-doc-red" />
      </header>
      <table className="w-full border-collapse">
        <thead className="hidden print:table-header-group">
          <tr>
            <td>
              <div className="h-[42mm]" />
            </td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-[18mm] pt-[8mm] pb-[6mm] align-top print:pt-0">{children}</td>
          </tr>
        </tbody>
        <tfoot className="hidden print:table-footer-group">
          <tr>
            <td>
              <div className="h-[22mm]" />
            </td>
          </tr>
        </tfoot>
      </table>
      <footer className="mt-auto bg-white px-[18mm] pb-[10mm] print:fixed print:inset-x-0 print:bottom-0">
        <FooterLine company={company} />
      </footer>
    </article>
  );
}

"use client";

import { ArrowLeft, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { DOCUMENTS_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import type { DocumentPageProps } from "@/types/hrms";

const T = DOCUMENTS_COPY.toolbar;

/**
 * Screen frame around a generated document: a toolbar that is hidden when printing,
 * and "Download PDF", which opens the browser's print dialog with the document's
 * file name suggested (the browser uses the page title as the PDF name).
 */
export function DocumentPage({ fileName, isPending, error, children }: DocumentPageProps) {
  const router = useRouter();

  const back = () => {
    if (window.history.length > 1) router.back();
    else router.push(HRMS_ROUTES.admin.documents);
  };

  const download = () => {
    const previous = document.title;
    if (fileName) document.title = fileName;
    window.addEventListener("afterprint", () => (document.title = previous), { once: true });
    window.print();
  };

  return (
    <div className="min-h-dvh bg-muted print:min-h-0 print:bg-white">
      <div className="sticky top-0 z-10 border-b border-border-light bg-background/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Button variant="outline" onClick={back}>
            <ArrowLeft /> {T.back}
          </Button>
          <p className="hidden flex-1 text-xs text-muted-foreground md:block">{T.hint}</p>
          <Button onClick={download} disabled={isPending || !!error}>
            <Download /> {T.download}
          </Button>
        </div>
      </div>
      <main className="overflow-x-auto py-8 print:overflow-visible print:p-0">
        {error ? (
          <div className="mx-auto max-w-md">
            <ErrorState message={errorMessage(error) || T.loadFailed} />
          </div>
        ) : isPending ? (
          <Skeleton className="mx-auto h-[297mm] w-[210mm] rounded-none" />
        ) : (
          children
        )}
      </main>
    </div>
  );
}

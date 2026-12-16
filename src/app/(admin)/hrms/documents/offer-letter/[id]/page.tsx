import { OfferLetterRoute } from "@/components/hrms/documents/DocumentRoutes";

export default async function OfferLetterPage({ params }: PageProps<"/hrms/documents/offer-letter/[id]">) {
  const { id } = await params;
  return <OfferLetterRoute id={id} />;
}

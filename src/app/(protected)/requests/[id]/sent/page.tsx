import { notFound } from "next/navigation";
import { RequestDetails } from "@/components/bookings/request-details";
import { getMyRentalRequest } from "@/server/services/rental-requests";
import { RentalRequestError } from "@/server/rental-request-error";
export default async function RequestSentPage({ params }: { params: Promise<{ id: string }> }) {
  let request;
  try { request = await getMyRentalRequest((await params).id); }
  catch (error) { if (error instanceof RentalRequestError && error.status === 404) notFound(); throw error; }
  return <RequestDetails request={request} sent/>;
}

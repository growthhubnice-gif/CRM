import { requireAdminViewer } from "@/lib/route-access";
import { MeetingForm } from "@/components/meeting-form";

export default async function NewMeetingPage() {
  await requireAdminViewer();
  return <MeetingForm />;
}

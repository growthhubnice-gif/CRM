import { requireAdminViewer } from "@/lib/route-access";
import { ContactForm } from "@/components/contact-form";

export default async function NewContactPage() {
  await requireAdminViewer();
  return <ContactForm />;
}

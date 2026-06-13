import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { isAdminRole } from "@/lib/roles";

export default async function HomePage() {
  const viewer = await getViewer();

  if (!viewer) {
    redirect("/login");
  }

  redirect(isAdminRole(viewer.role) ? "/dashboard" : "/attendance");
}

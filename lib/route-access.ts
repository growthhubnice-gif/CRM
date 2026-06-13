import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { isAdminRole } from "@/lib/roles";

export async function requireAdminViewer() {
  const viewer = await getViewer();

  if (!viewer) {
    redirect("/login");
  }

  if (!isAdminRole(viewer.role)) {
    redirect("/attendance");
  }

  return viewer;
}

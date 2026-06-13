import type { ViewerProfile } from "@/lib/types";
import { createClient as createServerClient } from "@/lib/supabase/server";

export async function getViewer(): Promise<ViewerProfile | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const { data: byUserId } = await supabase
      .from("employees")
      .select("id, name, email, role, department, user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const employee =
      byUserId ||
      (user.email
        ? (
            await supabase
              .from("employees")
              .select("id, name, email, role, department, user_id")
              .ilike("email", user.email)
              .maybeSingle()
          ).data
        : null);

    return {
      id: employee?.id ?? user.id,
      name:
        employee?.name ??
        user.user_metadata?.name ??
        user.email?.split("@")[0] ??
        "Authenticated User",
      email: employee?.email ?? user.email ?? "",
      role: employee?.role ?? "employee",
      department: employee?.department ?? "Operations",
    };
  } catch {
    return null;
  }
}

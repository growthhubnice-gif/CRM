export function isAdminRole(role: string | null | undefined) {
  const normalizedRole = role?.trim().toLowerCase();
  return normalizedRole === "admin" || normalizedRole === "manager";
}

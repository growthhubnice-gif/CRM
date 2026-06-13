import { createClient as createServerClient } from "@/lib/supabase/server";
import type {
  AttendanceRecord,
  AttendanceSummary,
  Contact,
  Employee,
  Meeting,
} from "@/lib/types";

const hasEnv = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

function getRelationRecord<T extends Record<string, unknown>>(value: unknown) {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return (value[0] as T | undefined) ?? null;
  }

  if (typeof value === "object") {
    return value as T;
  }

  return null;
}

export async function getContacts(): Promise<Contact[]> {
  if (!hasEnv) {
    return [];
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("contacts")
      .select(
        "id, name, email, phone, company, position, status, notes, assigned_to, created_at, employees(name)",
      )
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((contact) => ({
      id: contact.id,
      name: contact.name,
      email: contact.email ?? "",
      phone: contact.phone ?? "",
      company: contact.company ?? "",
      position: contact.position ?? "",
      status: contact.status ?? "lead",
      notes: contact.notes ?? "",
      assignedTo: contact.assigned_to ?? undefined,
      assignedToName: getRelationRecord<{ name?: string }>(contact.employees)?.name,
    }));
  } catch {
    return [];
  }
}

export async function getMeetings(): Promise<Meeting[]> {
  if (!hasEnv) {
    return [];
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("meetings")
      .select(
        "id, title, meeting_date, meeting_type, status, notes, contacts(name, company), employees(name)",
      )
      .order("meeting_date", { ascending: true });

    if (error || !data) {
      return [];
    }

    return data.map((meeting) => ({
      id: meeting.id,
      title: meeting.title,
      meetingDate: meeting.meeting_date,
      meetingType: meeting.meeting_type ?? "Meeting",
      status: meeting.status ?? "scheduled",
      notes: meeting.notes ?? "",
      contactName:
        getRelationRecord<{ name?: string }>(meeting.contacts)?.name ??
        "Unknown contact",
      company:
        getRelationRecord<{ company?: string }>(meeting.contacts)?.company ?? "",
      employeeName:
        getRelationRecord<{ name?: string }>(meeting.employees)?.name ??
        "Unassigned",
    }));
  } catch {
    return [];
  }
}

export async function getEmployees(): Promise<Employee[]> {
  if (!hasEnv) {
    return [];
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("employees")
      .select("id, name, email, role, department, status, phone")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((employee) => ({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role ?? "employee",
      department: employee.department ?? "Operations",
      status: employee.status ?? "active",
      phone: employee.phone ?? undefined,
    }));
  } catch {
    return [];
  }
}

export async function getAttendanceRecords(): Promise<AttendanceRecord[]> {
  if (!hasEnv) {
    return [];
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("attendance")
      .select(
        "id, employee_id, attendance_date, login_time, logout_time, total_minutes, employees(name, email)",
      )
      .order("attendance_date", { ascending: false })
      .order("login_time", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id,
      employeeId: row.employee_id,
      employeeName:
        getRelationRecord<{ name?: string }>(row.employees)?.name ??
        "Unknown employee",
      employeeEmail:
        getRelationRecord<{ email?: string }>(row.employees)?.email ?? "",
      attendanceDate: row.attendance_date,
      loginTime: row.login_time,
      logoutTime: row.logout_time,
      totalMinutes: row.total_minutes ?? null,
    }));
  } catch {
    return [];
  }
}

export async function getAttendanceSummary(): Promise<AttendanceSummary[]> {
  if (!hasEnv) {
    return [];
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("attendance_daily_summary")
      .select(
        "user_id, employee_id, employee_name, employee_email, attendance_date, first_login, last_logout, total_minutes, sessions",
      )
      .order("attendance_date", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      userId: row.user_id,
      employeeId: row.employee_id,
      employeeName: row.employee_name,
      employeeEmail: row.employee_email,
      attendanceDate: row.attendance_date,
      firstLogin: row.first_login,
      lastLogout: row.last_logout,
      totalMinutes: row.total_minutes ?? null,
      sessions: Number(row.sessions ?? 0),
    }));
  } catch {
    return [];
  }
}

export function formatDateTime(value: string | null, fallback = "-") {
  if (!value) {
    return fallback;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatAttendanceDuration(totalMinutes: number | null) {
  if (!totalMinutes && totalMinutes !== 0) {
    return "-";
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}m`;
}

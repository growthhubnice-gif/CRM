import Link from "next/link";
import { CalendarClock, Clock3, UserPlus } from "lucide-react";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { getAttendanceRecords, getContacts, getEmployees, getMeetings } from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

export default async function DashboardPage() {
  await requireAdminViewer();

  const [contacts, meetings, employees, attendance] = await Promise.all([
    getContacts(),
    getMeetings(),
    getEmployees(),
    getAttendanceRecords(),
  ]);

  const activeAttendance = attendance.filter((item) => !item.logoutTime).length;

  return (
    <div className="data-grid">
      <PageHeader
        title="Dashboard"
        description="Admin overview of your CRM and attendance activity."
      />

      <section className="surface-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Quick actions</h2>
            <p className="muted">Keep the most-used admin actions in reach.</p>
          </div>
        </div>
        <div className="quick-actions">
          <Link className="button" href="/contacts/new">
            <UserPlus size={18} />
            Add contact
          </Link>
          <Link className="button-secondary" href="/meetings/new">
            <CalendarClock size={18} />
            Schedule meeting
          </Link>
          <Link className="button-secondary" href="/reports/attendance">
            <Clock3 size={18} />
            View report
          </Link>
        </div>
      </section>

      <section className="cards-grid">
        <MetricCard
          label="Contacts"
          meta="Saved client and lead records"
          value={String(contacts.length)}
        />
        <MetricCard
          label="Meetings"
          meta="Scheduled calls and reviews"
          value={String(meetings.length)}
        />
        <MetricCard
          label="Employees"
          meta="People listed in the CRM"
          value={String(employees.length)}
        />
        <MetricCard
          label="Active Sessions"
          meta="Open attendance sessions right now"
          tone="success"
          value={String(activeAttendance)}
        />
      </section>
    </div>
  );
}

import { redirect } from "next/navigation";
import { AttendancePunchCard } from "@/components/attendance-punch-card";
import { EmployeeAttendanceView } from "@/components/employee-attendance-view";
import { PageHeader } from "@/components/page-header";
import { getViewer } from "@/lib/auth";
import {
  formatAttendanceDuration,
  formatDateTime,
  getAttendanceSummary,
  getAttendanceRecords,
} from "@/lib/crm-data";
import { isAdminRole } from "@/lib/roles";

export default async function AttendancePage() {
  const viewer = await getViewer();

  if (!viewer) {
    redirect("/login");
  }

  const attendance = await getAttendanceRecords();
  const attendanceSummary = await getAttendanceSummary();
  const isAdmin = isAdminRole(viewer.role);

  if (!isAdmin) {
    return (
      <div className="data-grid">
        <PageHeader
          title="View your attendance"
          description="Punch in, punch out, review your own attendance history, and export your records anytime."
        />

        <AttendancePunchCard employeeId={viewer.id} initialRecords={attendance} />
        <EmployeeAttendanceView records={attendance} summary={attendanceSummary} />
      </div>
    );
  }

  const activeCount = attendance.filter((row) => !row.logoutTime).length;
  const completedRows = attendance.filter((row) => row.totalMinutes).length;
  const averageMinutes = completedRows
    ? Math.round(
        attendance.reduce((sum, row) => sum + (row.totalMinutes ?? 0), 0) /
          completedRows,
      )
    : 0;

  return (
    <div className="data-grid">
      <PageHeader
        title="Attendance"
        description="Admin view of team attendance activity."
      />

      <section className="cards-grid">
        <div className="stat-card fade-up">
          <div className="stat-kicker">Currently active</div>
          <div className="stat-value">{activeCount}</div>
          <div className="stat-meta">Employees with open attendance sessions</div>
        </div>
        <div className="stat-card fade-up-delay-1">
          <div className="stat-kicker">Closed sessions</div>
          <div className="stat-value">
            {attendance.filter((row) => row.logoutTime).length}
          </div>
          <div className="stat-meta">Completed workday logs</div>
        </div>
        <div className="stat-card fade-up-delay-2">
          <div className="stat-kicker">Average tracked time</div>
          <div className="stat-value">{formatAttendanceDuration(averageMinutes)}</div>
          <div className="stat-meta">Average completed session length</div>
        </div>
      </section>

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Team attendance feed</h2>
            <p className="muted">Login and logout records from the CRM auth flow.</p>
          </div>
          <span className="tag success">{attendance.length} records</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Login</th>
                <th>Logout</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length ? (
                attendance.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.employeeName}</strong>
                      <span className="muted">{record.employeeEmail}</span>
                    </td>
                    <td>{record.attendanceDate}</td>
                    <td>{formatDateTime(record.loginTime)}</td>
                    <td>{formatDateTime(record.logoutTime, "Still active")}</td>
                    <td>{formatAttendanceDuration(record.totalMinutes)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={5}>
                    No attendance records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

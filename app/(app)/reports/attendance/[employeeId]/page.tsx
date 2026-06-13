import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  formatAttendanceDuration,
  formatDateTime,
  getAttendanceRecords,
  getAttendanceSummary,
  getEmployees,
} from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

type EmployeeAttendanceReportPageProps = {
  params: Promise<{
    employeeId: string;
  }>;
};

export default async function EmployeeAttendanceReportPage({
  params,
}: EmployeeAttendanceReportPageProps) {
  await requireAdminViewer();
  const { employeeId } = await params;

  const [employees, attendanceSummary, attendanceRecords] = await Promise.all([
    getEmployees(),
    getAttendanceSummary(),
    getAttendanceRecords(),
  ]);

  const employee = employees.find((entry) => entry.id === employeeId);

  if (!employee) {
    notFound();
  }

  const employeeSummary = attendanceSummary.filter(
    (record) => record.employeeId === employeeId,
  );
  const employeeSessions = attendanceRecords.filter(
    (record) => record.employeeId === employeeId,
  );

  return (
    <div className="data-grid">
      <div className="surface-card fade-up">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Attendance report</div>
            <h1 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", marginTop: 14 }}>
              {employee.name}
            </h1>
            <p className="muted" style={{ maxWidth: 720, lineHeight: 1.75 }}>
              {employee.email} / {employee.department}
            </p>
          </div>

          <Link className="button-ghost" href="/reports/attendance">
            <ArrowLeft size={18} />
            Back to employees
          </Link>
        </div>
      </div>

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Daily attendance summary</h2>
            <p className="muted">One row per day for this employee.</p>
          </div>
          <span className="tag">{employeeSummary.length} days</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>First login</th>
                <th>Last logout</th>
                <th>Sessions</th>
                <th>Total time</th>
              </tr>
            </thead>
            <tbody>
              {employeeSummary.length ? (
                employeeSummary.map((record) => (
                  <tr key={`${record.employeeId}-${record.attendanceDate}`}>
                    <td>{record.attendanceDate}</td>
                    <td>{formatDateTime(record.firstLogin)}</td>
                    <td>{formatDateTime(record.lastLogout, "Still active")}</td>
                    <td>{record.sessions}</td>
                    <td>{formatAttendanceDuration(record.totalMinutes)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={5}>
                    No daily summary is available yet for this employee.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Session history</h2>
            <p className="muted">Detailed clock in and clock out sessions.</p>
          </div>
          <span className="tag success">{employeeSessions.length} sessions</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock in</th>
                <th>Clock out</th>
                <th>Total time</th>
              </tr>
            </thead>
            <tbody>
              {employeeSessions.length ? (
                employeeSessions.map((record) => (
                  <tr key={record.id}>
                    <td>{record.attendanceDate}</td>
                    <td>{formatDateTime(record.loginTime)}</td>
                    <td>{formatDateTime(record.logoutTime, "Still active")}</td>
                    <td>{formatAttendanceDuration(record.totalMinutes)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={4}>
                    No session history is available yet for this employee.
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

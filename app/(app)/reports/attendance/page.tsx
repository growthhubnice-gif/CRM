import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { formatAttendanceDuration, getAttendanceSummary, getEmployees } from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

export default async function AttendanceReportPage() {
  await requireAdminViewer();
  const [attendance, employees] = await Promise.all([
    getAttendanceSummary(),
    getEmployees(),
  ]);

  const reportRows = employees.map((employee) => {
    const employeeSummary = attendance.filter(
      (record) => record.employeeId === employee.id,
    );
    const totalMinutes = employeeSummary.reduce(
      (sum, record) => sum + (record.totalMinutes ?? 0),
      0,
    );
    const latestDate = employeeSummary[0]?.attendanceDate ?? "-";

    return {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      trackedDays: employeeSummary.length,
      latestDate,
      totalMinutes,
    };
  });

  return (
    <div className="data-grid">
      <PageHeader
        title="Attendance Report"
        description="Choose an employee first, then open that employee's detailed attendance report."
      />

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Employee reports</h2>
            <p className="muted">Open one employee at a time for a cleaner admin review flow.</p>
          </div>
          <span className="tag">{reportRows.length} employees</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Tracked days</th>
                <th>Latest date</th>
                <th>Total time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reportRows.length ? (
                reportRows.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.name}</strong>
                      <span className="muted">{record.email}</span>
                    </td>
                    <td>{record.department}</td>
                    <td>{record.trackedDays}</td>
                    <td>{record.latestDate}</td>
                    <td>{formatAttendanceDuration(record.totalMinutes)}</td>
                    <td>
                      <Link className="button-secondary report-link-button" href={`/reports/attendance/${record.id}`}>
                        View report
                        <ArrowRight size={16} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={6}>
                    No employees found for attendance reports yet.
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

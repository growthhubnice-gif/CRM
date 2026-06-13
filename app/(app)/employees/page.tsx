import { PageHeader } from "@/components/page-header";
import { getEmployees } from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

export default async function EmployeesPage() {
  await requireAdminViewer();
  const employees = await getEmployees();

  return (
    <div className="data-grid">
      <PageHeader
        title="Employees"
        description="A simple directory of the people using the CRM."
      />

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Team directory</h2>
            <p className="muted">Employees mapped to CRM access.</p>
          </div>
          <span className="tag">{employees.length} records</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {employees.length ? (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.role}</td>
                    <td>{employee.department}</td>
                    <td>
                      <span className={`tag ${employee.status === "active" ? "success" : ""}`}>
                        {employee.status}
                      </span>
                    </td>
                    <td>{employee.phone ?? "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={6}>
                    No employees found.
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

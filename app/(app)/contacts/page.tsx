import { PageHeader } from "@/components/page-header";
import { getContacts } from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

export default async function ContactsPage() {
  await requireAdminViewer();
  const contacts = await getContacts();

  return (
    <div className="data-grid">
      <PageHeader
        actionHref="/contacts/new"
        actionLabel="Add contact"
        title="Contacts"
        description="Manage your contact list in a simple table."
      />

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>All contacts</h2>
            <p className="muted">Live records from the CRM.</p>
          </div>
          <span className="tag">{contacts.length} records</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {contacts.length ? (
                contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <strong>{contact.name}</strong>
                      <span className="muted">{contact.position || "No position"}</span>
                    </td>
                    <td>{contact.company || "-"}</td>
                    <td>
                      <strong>{contact.email || "No email"}</strong>
                      <span className="muted">{contact.phone || "No phone"}</span>
                    </td>
                    <td>
                      <span
                        className={`tag ${contact.status === "customer" ? "success" : contact.status === "proposal" ? "warning" : ""}`}
                      >
                        {contact.status}
                      </span>
                    </td>
                    <td>{contact.assignedToName ?? "Unassigned"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={5}>
                    No contacts yet.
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

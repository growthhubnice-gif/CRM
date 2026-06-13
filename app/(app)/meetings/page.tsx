import { PageHeader } from "@/components/page-header";
import { getMeetings } from "@/lib/crm-data";
import { requireAdminViewer } from "@/lib/route-access";

function formatMeetingDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function MeetingsPage() {
  await requireAdminViewer();
  const meetings = await getMeetings();

  return (
    <div className="data-grid">
      <PageHeader
        actionHref="/meetings/new"
        actionLabel="Schedule meeting"
        title="Meetings"
        description="Keep meetings and follow-ups organized."
      />

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>All meetings</h2>
            <p className="muted">Scheduled calls, demos, and reviews.</p>
          </div>
          <span className="tag">{meetings.length} items</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Contact</th>
                <th>Owner</th>
                <th>Date</th>
                <th>Status</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {meetings.length ? (
                meetings.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>
                      <strong>{meeting.title}</strong>
                      <span className="muted">{meeting.notes || "No notes"}</span>
                    </td>
                    <td>
                      <strong>{meeting.contactName}</strong>
                      <span className="muted">{meeting.company || "-"}</span>
                    </td>
                    <td>{meeting.employeeName}</td>
                    <td>{formatMeetingDate(meeting.meetingDate)}</td>
                    <td>
                      <span
                        className={`tag ${meeting.status === "confirmed" || meeting.status === "completed" ? "success" : meeting.status === "cancelled" ? "danger" : "warning"}`}
                      >
                        {meeting.status}
                      </span>
                    </td>
                    <td>{meeting.meetingType}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="empty-state" colSpan={6}>
                    No meetings yet.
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

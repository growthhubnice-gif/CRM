"use client";

import { CalendarDays, Download, FileSpreadsheet, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import type { AttendanceRecord, AttendanceSummary } from "@/lib/types";

type EmployeeAttendanceViewProps = {
  records: AttendanceRecord[];
  summary: AttendanceSummary[];
};

function formatDateTime(value: string | null, fallback = "-") {
  if (!value) {
    return fallback;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatAttendanceDuration(totalMinutes: number | null) {
  if (!totalMinutes && totalMinutes !== 0) {
    return "-";
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}m`;
}

function escapeCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function EmployeeAttendanceView({
  records,
  summary,
}: EmployeeAttendanceViewProps) {
  const [monthFilter, setMonthFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (dateFilter) {
        return record.attendanceDate === dateFilter;
      }

      if (monthFilter) {
        return record.attendanceDate.startsWith(monthFilter);
      }

      return true;
    });
  }, [dateFilter, monthFilter, records]);

  const filteredSummary = useMemo(() => {
    return summary.filter((record) => {
      if (dateFilter) {
        return record.attendanceDate === dateFilter;
      }

      if (monthFilter) {
        return record.attendanceDate.startsWith(monthFilter);
      }

      return true;
    });
  }, [dateFilter, monthFilter, summary]);

  const activeLabel = dateFilter
    ? `Showing ${dateFilter}`
    : monthFilter
      ? `Showing ${monthFilter}`
      : "Showing all dates";

  function clearFilters() {
    setMonthFilter("");
    setDateFilter("");
  }

  function downloadFile(content: BlobPart, fileName: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const header = ["Date", "Clock In", "Clock Out", "Total Time"];
    const rows = filteredRecords.map((record) => [
      record.attendanceDate,
      formatDateTime(record.loginTime),
      formatDateTime(record.logoutTime, "Still active"),
      formatAttendanceDuration(record.totalMinutes),
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => escapeCell(cell)).join(","))
      .join("\n");

    downloadFile(csv, "attendance-records.csv", "text/csv;charset=utf-8;");
  }

  function exportExcel() {
    const rows = filteredRecords
      .map(
        (record) => `
          <tr>
            <td>${record.attendanceDate}</td>
            <td>${formatDateTime(record.loginTime)}</td>
            <td>${formatDateTime(record.logoutTime, "Still active")}</td>
            <td>${formatAttendanceDuration(record.totalMinutes)}</td>
          </tr>`,
      )
      .join("");

    const html = `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Clock In</th>
            <th>Clock Out</th>
            <th>Total Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;

    downloadFile(
      html,
      "attendance-records.xls",
      "application/vnd.ms-excel;charset=utf-8;",
    );
  }

  return (
    <>
      <section className="surface-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <div className="eyebrow">View your attendance</div>
            <h2 style={{ margin: "14px 0 0" }}>Filter your attendance history</h2>
            <p className="muted">
              Select a month or a specific date to review your own records and download them.
            </p>
          </div>
          <span className="tag">
            <CalendarDays size={14} />
            {activeLabel}
          </span>
        </div>

        <div className="attendance-toolbar">
          <div className="attendance-filter-grid">
            <label className="field">
              <span>Month</span>
              <input
                type="month"
                value={monthFilter}
                onChange={(event) => {
                  setMonthFilter(event.target.value);
                  if (event.target.value) {
                    setDateFilter("");
                  }
                }}
              />
            </label>

            <label className="field">
              <span>Date</span>
              <input
                type="date"
                value={dateFilter}
                onChange={(event) => {
                  setDateFilter(event.target.value);
                  if (event.target.value) {
                    setMonthFilter("");
                  }
                }}
              />
            </label>
          </div>

          <div className="attendance-toolbar-actions">
            <button
              className="button-ghost attendance-export-button"
              onClick={clearFilters}
              type="button"
            >
              <RotateCcw size={16} />
              Clear
            </button>
            <button
              className="button-secondary attendance-export-button"
              onClick={exportCsv}
              type="button"
            >
              <Download size={16} />
              Export CSV
            </button>
            <button
              className="button attendance-export-button"
              onClick={exportExcel}
              type="button"
            >
              <FileSpreadsheet size={16} />
              Export Excel
            </button>
          </div>
        </div>
      </section>

      <section className="table-card fade-up-delay-1">
        <div className="surface-header">
          <div>
            <h2 style={{ margin: 0 }}>Your attendance logs</h2>
            <p className="muted">
              Only your own clock in and clock out records are shown here.
            </p>
          </div>
          <span className="tag success">{filteredRecords.length} records</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Total Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length ? (
                filteredRecords.map((record) => (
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
                    No attendance logs match the selected filter.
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
            <h2 style={{ margin: 0 }}>Your daily summary</h2>
            <p className="muted">Daily totals update automatically from your attendance logs.</p>
          </div>
          <span className="tag">{filteredSummary.length} days</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>First In</th>
                <th>Last Out</th>
                <th>Sessions</th>
                <th>Total Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredSummary.length ? (
                filteredSummary.map((record) => (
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
                    No daily summaries match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

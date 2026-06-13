"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const initialMeeting = {
  title: "",
  meeting_date: "",
  meeting_type: "Call",
  status: "scheduled",
  notes: "",
};

const meetingTypeOptions = [
  { value: "Call", label: "Call" },
  { value: "Demo", label: "Demo" },
  { value: "Workshop", label: "Workshop" },
  { value: "Review", label: "Review" },
];

const meetingStatusOptions = [
  { value: "scheduled", label: "Scheduled" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const slotHours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const slotMinutes = [0, 30];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function parseMeetingDate(value: string) {
  if (!value) {
    return null;
  }

  const [datePart, timePart] = value.split("T");

  if (!datePart || !timePart) {
    return null;
  }

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day) ||
    Number.isNaN(hour) ||
    Number.isNaN(minute)
  ) {
    return null;
  }

  return new Date(year, month - 1, day, hour, minute);
}

function formatMeetingDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatMeetingDateLabel(value: string) {
  const parsed = parseMeetingDate(value);

  if (!parsed) {
    return "Select meeting date";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function formatTimeSlotLabel(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getCalendarDays(month: Date) {
  const firstDayOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const calendarStart = new Date(firstDayOfMonth);
  calendarStart.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const nextDay = new Date(calendarStart);
    nextDay.setDate(calendarStart.getDate() + index);
    return nextDay;
  });
}

export function MeetingForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialMeeting);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [openPopover, setOpenPopover] = useState<
    "meetingType" | "status" | "meetingDate" | "year" | null
  >(null);
  const selectedDate = useMemo(
    () => parseMeetingDate(form.meeting_date),
    [form.meeting_date],
  );
  const today = useMemo(() => new Date(), []);
  const currentMonthStart = useMemo(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
    [today],
  );
  const [displayMonth, setDisplayMonth] = useState(currentMonthStart);
  const availableYears = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => currentMonthStart.getFullYear() + index),
    [currentMonthStart],
  );

  const meetingTypeRef = useRef<HTMLDivElement | null>(null);
  const meetingStatusRef = useRef<HTMLDivElement | null>(null);
  const meetingDateRef = useRef<HTMLDivElement | null>(null);

  const activeMeetingType =
    meetingTypeOptions.find((option) => option.value === form.meeting_type) ??
    meetingTypeOptions[0];
  const activeMeetingStatus =
    meetingStatusOptions.find((option) => option.value === form.status) ??
    meetingStatusOptions[0];
  const calendarDays = useMemo(() => getCalendarDays(displayMonth), [displayMonth]);
  const availableSlots = useMemo(() => {
    if (!selectedDate) {
      return [];
    }

    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      0,
      0,
      0,
      0,
    );
    const selectedDay = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      0,
      0,
      0,
      0,
    );

    return slotHours.flatMap((hour) =>
      slotMinutes
        .map((minute) => {
          const slot = new Date(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate(),
            hour,
            minute,
            0,
            0,
          );
          const isPastSlot =
            selectedDay.getTime() === startOfToday.getTime() &&
            slot.getTime() < today.getTime();

          return {
            value: formatMeetingDateValue(slot),
            label: formatTimeSlotLabel(slot),
            disabled: isPastSlot,
          };
        })
        .filter((slot) => !slot.disabled),
    );
  }, [selectedDate, today]);

  useEffect(() => {
    function handlePointer(event: MouseEvent) {
      const target = event.target as Node;

      if (
        !meetingTypeRef.current?.contains(target) &&
        !meetingStatusRef.current?.contains(target) &&
        !meetingDateRef.current?.contains(target)
      ) {
        setOpenPopover(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPopover(null);
      }
    }

    window.addEventListener("mousedown", handlePointer);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handlePointer);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (selectedDate) {
      setDisplayMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
      );
    }
  }, [selectedDate]);

  function updateMeetingDate(nextValue: string) {
    setForm((current) => ({
      ...current,
      meeting_date: nextValue,
    }));
  }

  function handleDaySelect(day: Date) {
    const next = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      9,
      0,
      0,
      0,
    );
    updateMeetingDate(formatMeetingDateValue(next));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!isSupabaseConfigured()) {
      setFeedback("Connect Supabase and sign in before saving meetings.");
      return;
    }

    try {
      const supabase = createClient();

      const { error } = await supabase.from("meetings").insert(form);

      if (error) {
        throw error;
      }

      startTransition(() => {
        router.push("/meetings");
        router.refresh();
      });
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Unable to schedule meeting right now.",
      );
    }
  }

  return (
    <div className="form-card fade-up">
      <div className="section-heading">
        <div>
          <div className="eyebrow">Meetings</div>
          <h1 style={{ fontSize: "2rem", marginTop: 16 }}>Schedule meeting</h1>
          <p className="muted">Capture the client, host, schedule, type, and agenda.</p>
        </div>
        <Link
          aria-label="Close and return to dashboard"
          className="button-ghost form-close-button"
          href="/dashboard"
        >
          <X size={18} />
        </Link>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="title">Client and host</label>
            <input
              id="title"
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              placeholder="Acme team / Ayush"
              value={form.title}
            />
          </div>

          <div className="field">
            <label htmlFor="meeting-date">Meeting date</label>
            <div className="custom-select" ref={meetingDateRef}>
              <button
                aria-controls="meeting-date-menu"
                aria-expanded={openPopover === "meetingDate" || openPopover === "year"}
                className={`custom-select-trigger date-trigger${openPopover === "meetingDate" || openPopover === "year" ? " is-open" : ""}`}
                id="meeting-date"
                onClick={() =>
                  setOpenPopover((current) =>
                    current === "meetingDate" || current === "year"
                      ? null
                      : "meetingDate",
                  )
                }
                type="button"
              >
                <span className={form.meeting_date ? "" : "date-trigger-placeholder"}>
                  {formatMeetingDateLabel(form.meeting_date)}
                </span>
                <CalendarDays size={18} />
              </button>

              {openPopover === "meetingDate" || openPopover === "year" ? (
                <div className="date-picker-panel" id="meeting-date-menu">
                  <div className="date-picker-header">
                    <div>
                      <div className="date-picker-label">Meeting date</div>
                      <div className="date-picker-title-row">
                        <strong>
                          {displayMonth.toLocaleString("en-US", {
                            month: "long",
                          })}
                        </strong>
                        <button
                          className="button-ghost date-year-button"
                          onClick={() =>
                            setOpenPopover((current) =>
                              current === "year" ? "meetingDate" : "year",
                            )
                          }
                          type="button"
                        >
                          {displayMonth.getFullYear()}
                          <ChevronDown size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="date-picker-nav">
                      <button
                        className="button-ghost date-picker-nav-button"
                        disabled={displayMonth.getTime() <= currentMonthStart.getTime()}
                        onClick={() =>
                          setDisplayMonth((current) => {
                            const previousMonth = new Date(
                              current.getFullYear(),
                              current.getMonth() - 1,
                              1,
                            );
                            return previousMonth.getTime() < currentMonthStart.getTime()
                              ? current
                              : previousMonth;
                          })
                        }
                        type="button"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        className="button-ghost date-picker-nav-button"
                        onClick={() =>
                          setDisplayMonth(
                            (current) =>
                              new Date(current.getFullYear(), current.getMonth() + 1, 1),
                          )
                        }
                        type="button"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {openPopover === "year" ? (
                    <div className="year-scroll-panel">
                      {availableYears.map((year) => (
                          <button
                            className={`year-option${year === displayMonth.getFullYear() ? " is-active" : ""}`}
                            key={year}
                            onClick={() => {
                              setDisplayMonth(
                                new Date(year, displayMonth.getMonth(), 1),
                              );
                              setOpenPopover("meetingDate");
                            }}
                            type="button"
                          >
                            {year}
                          </button>
                        ))}
                    </div>
                  ) : null}

                  <div className="calendar-grid">
                    {weekdayLabels.map((label) => (
                      <div className="calendar-weekday" key={label}>
                        {label}
                      </div>
                    ))}

                    {calendarDays.map((day) => {
                      const isCurrentMonth =
                        day.getMonth() === displayMonth.getMonth();
                      const isBeforeToday =
                        new Date(
                          day.getFullYear(),
                          day.getMonth(),
                          day.getDate(),
                          0,
                          0,
                          0,
                          0,
                        ).getTime() <
                        new Date(
                          today.getFullYear(),
                          today.getMonth(),
                          today.getDate(),
                          0,
                          0,
                          0,
                          0,
                        ).getTime();
                      const isSelected =
                        selectedDate &&
                        day.getFullYear() === selectedDate.getFullYear() &&
                        day.getMonth() === selectedDate.getMonth() &&
                        day.getDate() === selectedDate.getDate();
                      const isToday =
                        day.toDateString() === new Date().toDateString();

                      return (
                        <button
                          className={`calendar-day${isCurrentMonth ? "" : " is-outside"}${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}${isBeforeToday ? " is-disabled" : ""}`}
                          disabled={isBeforeToday}
                          key={day.toISOString()}
                          onClick={() => handleDaySelect(day)}
                          type="button"
                        >
                          {day.getDate()}
                        </button>
                      );
                    })}
                  </div>

                  {selectedDate ? (
                    <div className="date-time-panel">
                      <div className="date-picker-label">
                        <Clock3 size={14} />
                        Available time slots
                      </div>

                      <div className="time-slot-grid">
                        {availableSlots.length ? (
                          availableSlots.map((slot) => (
                            <button
                              className={`time-pill${form.meeting_date === slot.value ? " is-active" : ""}`}
                              key={slot.value}
                              onClick={() => updateMeetingDate(slot.value)}
                              type="button"
                            >
                              {slot.label}
                            </button>
                          ))
                        ) : (
                          <div className="empty-state time-slot-empty">
                            No future time slots available for this day.
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}

                  <div className="date-picker-footer">
                    <button
                      className="button-ghost"
                      onClick={() =>
                        setForm((current) => ({ ...current, meeting_date: "" }))
                      }
                      type="button"
                    >
                      Clear
                    </button>
                    <button
                      className="button"
                      onClick={() => setOpenPopover(null)}
                      type="button"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="field">
            <label htmlFor="meeting-type">Meeting type</label>
            <div className="custom-select" ref={meetingTypeRef}>
              <button
                aria-controls="meeting-type-menu"
                aria-expanded={openPopover === "meetingType"}
                className={`custom-select-trigger${openPopover === "meetingType" ? " is-open" : ""}`}
                id="meeting-type"
                onClick={() =>
                  setOpenPopover((current) =>
                    current === "meetingType" ? null : "meetingType",
                  )
                }
                type="button"
              >
                <span>{activeMeetingType.label}</span>
                <ChevronDown
                  className={`custom-select-icon${openPopover === "meetingType" ? " is-open" : ""}`}
                  size={18}
                />
              </button>

              {openPopover === "meetingType" ? (
                <div className="custom-select-menu" id="meeting-type-menu" role="listbox">
                  {meetingTypeOptions.map((option) => {
                    const isActive = option.value === form.meeting_type;

                    return (
                      <button
                        aria-selected={isActive}
                        className={`custom-select-option${isActive ? " is-active" : ""}`}
                        key={option.value}
                        onClick={() => {
                          setForm((current) => ({ ...current, meeting_type: option.value }));
                          setOpenPopover(null);
                        }}
                        role="option"
                        type="button"
                      >
                        <span>{option.label}</span>
                        {isActive ? <Check size={16} /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          <div className="field">
            <label htmlFor="meeting-status">Status</label>
            <div className="custom-select" ref={meetingStatusRef}>
              <button
                aria-controls="meeting-status-menu"
                aria-expanded={openPopover === "status"}
                className={`custom-select-trigger${openPopover === "status" ? " is-open" : ""}`}
                id="meeting-status"
                onClick={() =>
                  setOpenPopover((current) => (current === "status" ? null : "status"))
                }
                type="button"
              >
                <span>{activeMeetingStatus.label}</span>
                <ChevronDown
                  className={`custom-select-icon${openPopover === "status" ? " is-open" : ""}`}
                  size={18}
                />
              </button>

              {openPopover === "status" ? (
                <div className="custom-select-menu" id="meeting-status-menu" role="listbox">
                  {meetingStatusOptions.map((option) => {
                    const isActive = option.value === form.status;

                    return (
                      <button
                        aria-selected={isActive}
                        className={`custom-select-option${isActive ? " is-active" : ""}`}
                        key={option.value}
                        onClick={() => {
                          setForm((current) => ({ ...current, status: option.value }));
                          setOpenPopover(null);
                        }}
                        role="option"
                        type="button"
                      >
                        <span>{option.label}</span>
                        {isActive ? <Check size={16} /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          <div className="field-full">
            <label htmlFor="meeting-notes">Agenda</label>
            <textarea
              id="meeting-notes"
              onChange={(event) =>
                setForm((current) => ({ ...current, notes: event.target.value }))
              }
              placeholder="Agenda, client context, and desired outcome."
              value={form.notes}
            />
          </div>
        </div>

        {feedback ? <div className="notice">{feedback}</div> : null}

        <div className="row-between">
          <Link className="button-ghost" href="/meetings">
            Back to meetings
          </Link>
          <button className="button" disabled={isPending} type="submit">
            {isPending ? "Scheduling..." : "Save meeting"}
          </button>
        </div>
      </form>
    </div>
  );
}

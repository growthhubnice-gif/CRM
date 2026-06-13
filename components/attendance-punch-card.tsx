"use client";

import { Clock3, LoaderCircle, LogIn, LogOut } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { AttendanceRecord } from "@/lib/types";

type AttendancePunchCardProps = {
  employeeId: string;
  initialRecords: AttendanceRecord[];
};

export function AttendancePunchCard({
  employeeId,
  initialRecords,
}: AttendancePunchCardProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const openRecord = useMemo(
    () => initialRecords.find((record) => !record.logoutTime) ?? null,
    [initialRecords],
  );

  async function clockIn() {
    setMessage(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please log in again.");
      }

      const { error } = await supabase.from("attendance").insert({
        employee_id: employeeId,
        user_id: user.id,
        login_time: new Date().toISOString(),
      });

      if (error?.code === "23505") {
        setMessage("You are already clocked in.");
        return;
      }

      if (error) {
        throw error;
      }

      setMessage("Clocked in successfully.");
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to clock in right now.",
      );
    }
  }

  async function clockOut() {
    setMessage(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please log in again.");
      }

      const { error } = await supabase
        .from("attendance")
        .update({
          logout_time: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .is("logout_time", null);

      if (error) {
        throw error;
      }

      setMessage("Clocked out successfully.");
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to clock out right now.",
      );
    }
  }

  return (
    <div className="surface-card fade-up">
      <div className="surface-header">
        <div>
          <div className="eyebrow">Attendance</div>
          <h2 style={{ margin: "14px 0 0" }}>Punch in and punch out</h2>
          <p className="muted">
            Your daily attendance status is shown here. Use the buttons to punch in and punch out.
          </p>
        </div>
        <div className={`tag ${openRecord ? "success" : ""}`}>
          <Clock3 size={14} />
          {openRecord ? "Clocked in" : "Clocked out"}
        </div>
      </div>

      <div className="attendance-punch-panel">
        <button
          className="button attendance-punch-button attendance-punch-in"
          disabled={isPending || Boolean(openRecord)}
          onClick={clockIn}
          type="button"
        >
          {isPending && !openRecord ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <LogIn size={18} />
          )}
          Clock in
        </button>

        <button
          className="button-secondary attendance-punch-button attendance-punch-out"
          disabled={isPending || !openRecord}
          onClick={clockOut}
          type="button"
        >
          {isPending && openRecord ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <LogOut size={18} />
          )}
          Clock out
        </button>
      </div>

      {message ? <div className="notice">{message}</div> : null}
    </div>
  );
}

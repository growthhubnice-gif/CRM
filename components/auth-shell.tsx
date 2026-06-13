"use client";

import Link from "next/link";

type AuthShellProps = {
  children: React.ReactNode;
  mode: "login" | "signup";
  title: string;
  subtitle: string;
};

export function AuthShell({
  children,
  mode,
  title,
  subtitle,
}: AuthShellProps) {
  const isLogin = mode === "login";

  return (
    <div className="auth-shell auth-shell-rich">
      <div className="auth-ambient auth-ambient-one" />
      <div className="auth-ambient auth-ambient-two" />

      <div className="auth-stage fade-up">
        <section className="auth-showcase glass-panel">
          <div className="auth-showcase-badge">Elite CRM</div>
          <div className="auth-showcase-copy">
            <h1>{isLogin ? "Modern access for admins and employees." : "Create your workspace access in seconds."}</h1>
            <p>
              {isLogin
                ? "Admins unlock the full CRM. Employees only see attendance, clock in, clock out, and their own logs."
                : "New users can sign up directly. Their employee profile is created automatically in Supabase."}
            </p>
          </div>

          <div className="auth-glow-grid">
            <div className="auth-glow-card">
              <span>Employee</span>
              <strong>Attendance only</strong>
            </div>
            <div className="auth-glow-card">
              <span>Admin</span>
              <strong>Full CRM + reports</strong>
            </div>
          </div>
        </section>

        <section className="auth-form-panel glass-panel">
          <div className="auth-tabs">
            <Link
              className={`auth-tab${isLogin ? " is-active" : ""}`}
              href="/login"
            >
              Login
            </Link>
            <Link
              className={`auth-tab${!isLogin ? " is-active" : ""}`}
              href="/signup"
            >
              Sign up
            </Link>
          </div>

          <div className="auth-form-header">
            <div className="eyebrow">Elite CRM</div>
            <h2>{title}</h2>
            <p className="muted">{subtitle}</p>
          </div>

          {children}
        </section>
      </div>
    </div>
  );
}

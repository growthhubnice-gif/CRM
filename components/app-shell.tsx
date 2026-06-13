"use client";

import {
  BriefcaseBusiness,
  CalendarClock,
  ChartColumnBig,
  Clock3,
  LayoutDashboard,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { isAdminRole } from "@/lib/roles";
import type { ViewerProfile } from "@/lib/types";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/meetings", label: "Meetings", icon: CalendarClock },
  { href: "/employees", label: "Employees", icon: BriefcaseBusiness },
  { href: "/attendance", label: "Attendance", icon: Clock3 },
  { href: "/reports/attendance", label: "Reports", icon: ChartColumnBig },
];

type AppShellProps = {
  children: React.ReactNode;
  viewer: ViewerProfile;
};

export function AppShell({ children, viewer }: AppShellProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const isAdmin = isAdminRole(viewer.role);
  const visibleNavItems = isAdmin
    ? navItems
    : navItems
        .filter((item) => item.href === "/attendance")
        .map((item) => ({ ...item, label: "View attendance" }));

  useEffect(() => {
    const stored = window.localStorage.getItem("elite-sidebar-collapsed");
    setIsCollapsed(stored === "true");

    const mediaQuery = window.matchMedia("(min-width: 981px)");
    const syncViewport = () => {
      const nextIsDesktop = mediaQuery.matches;
      setIsDesktop(nextIsDesktop);

      if (nextIsDesktop) {
        setIsMobileOpen(false);
      }
    };

    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);

    return () => {
      mediaQuery.removeEventListener("change", syncViewport);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("elite-sidebar-collapsed", String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const toggleButtonClass = isDesktop
    ? isCollapsed
      ? " is-collapsed"
      : " is-expanded"
    : isMobileOpen
      ? " is-expanded"
      : " is-collapsed";

  function handleSidebarToggle() {
    if (isDesktop) {
      setIsCollapsed((current) => !current);
      return;
    }

    setIsMobileOpen((current) => !current);
  }

  return (
    <div className="page-shell">
      <div className="app-shell">
        <div className="content-column">
          <div className="topbar fade-up-delay-1">
            <div className="topbar-spacer">
              <button
                aria-label="Open sidebar"
                className={`button-ghost sidebar-mobile-trigger sidebar-toggle${isMobileOpen ? " is-hidden is-expanded" : " is-collapsed"}`}
                onClick={() => setIsMobileOpen(true)}
                type="button"
              >
                <span className="sidebar-toggle-lines" aria-hidden="true">
                  <span />
                  <span />
                </span>
              </button>
            </div>

            <div className="topbar-actions">
              <ThemeToggle />
            </div>
          </div>

          <main>{children}</main>
        </div>

        <div
          aria-hidden={!isMobileOpen}
          className={`sidebar-backdrop${isMobileOpen ? " is-visible" : ""}`}
          onClick={() => setIsMobileOpen(false)}
        />

        <aside
          className={`sidebar fade-up${isCollapsed ? " is-collapsed" : ""}${isMobileOpen ? " is-mobile-open" : ""}`}
        >
          <div className="sidebar-header">
            <button
              aria-label={
                isDesktop
                  ? isCollapsed
                    ? "Expand sidebar"
                    : "Collapse sidebar"
                  : isMobileOpen
                    ? "Close sidebar"
                    : "Open sidebar"
              }
              className={`button-ghost sidebar-toggle${toggleButtonClass}`}
              onClick={handleSidebarToggle}
              type="button"
            >
              <span className="sidebar-toggle-lines" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>

            <div className="sidebar-brand">
              <div className="brand-mark">E</div>
              <div className="sidebar-brand-text">Elite CRM</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {visibleNavItems.map(({ href, label, icon: Icon }) => {
              const isActive =
                pathname === href ||
                (href !== "/dashboard" && pathname.startsWith(`${href}/`));

              return (
                <Link
                  className={`nav-link${isActive ? " is-active" : ""}`}
                  href={href}
                  key={href}
                  title={label}
                >
                  <span className="nav-icon">
                    <Icon size={18} />
                  </span>
                  <span className="nav-label">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user">{viewer.name}</div>
            <div className="muted">{viewer.role}</div>
            <div className="sidebar-footer-actions">
              <LogoutButton />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

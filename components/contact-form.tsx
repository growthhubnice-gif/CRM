"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  position: "",
  status: "lead",
  notes: "",
};

const lifecycleOptions = [
  { value: "lead", label: "Lead" },
  { value: "qualified", label: "Qualified" },
  { value: "proposal", label: "Proposal" },
  { value: "customer", label: "Customer" },
];

export function ContactForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isStageOpen, setIsStageOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeLifecycle =
    lifecycleOptions.find((option) => option.value === form.status) ??
    lifecycleOptions[0];

  useEffect(() => {
    function handlePointer(event: MouseEvent) {
      if (!stageRef.current?.contains(event.target as Node)) {
        setIsStageOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsStageOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointer);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handlePointer);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!isSupabaseConfigured()) {
      setFeedback("Connect Supabase and sign in to save contacts to the live CRM.");
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.from("contacts").insert({
        ...form,
        created_by: user?.id,
      });

      if (error) {
        throw error;
      }

      startTransition(() => {
        router.push("/contacts");
        router.refresh();
      });
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Unable to save contact right now.",
      );
    }
  }

  return (
    <div className="form-card fade-up">
      <div className="section-heading">
        <div>
          <div className="eyebrow">Contacts</div>
          <h1 style={{ fontSize: "2rem", marginTop: 16 }}>Add contact</h1>
          <p className="muted">
            Save a new contact into the CRM.
          </p>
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
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Priya Nair"
              value={form.name}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="priya@northstar.ai"
              type="email"
              value={form.email}
            />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              placeholder="+1 (555) 880-2190"
              value={form.phone}
            />
          </div>
          <div className="field">
            <label htmlFor="company">Company</label>
            <input
              id="company"
              onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))}
              placeholder="Northstar AI"
              value={form.company}
            />
          </div>
          <div className="field">
            <label htmlFor="position">Position</label>
            <input
              id="position"
              onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))}
              placeholder="Head of Operations"
              value={form.position}
            />
          </div>
          <div className="field">
            <label htmlFor="status">Lifecycle stage</label>
            <div className="custom-select" ref={stageRef}>
              <button
                aria-controls="lifecycle-stage-menu"
                aria-expanded={isStageOpen}
                className={`custom-select-trigger${isStageOpen ? " is-open" : ""}`}
                id="status"
                onClick={() => setIsStageOpen((current) => !current)}
                type="button"
              >
                <span>{activeLifecycle.label}</span>
                <ChevronDown
                  className={`custom-select-icon${isStageOpen ? " is-open" : ""}`}
                  size={18}
                />
              </button>

              {isStageOpen ? (
                <div className="custom-select-menu" id="lifecycle-stage-menu" role="listbox">
                  {lifecycleOptions.map((option) => {
                    const isActive = option.value === form.status;

                    return (
                      <button
                        aria-selected={isActive}
                        className={`custom-select-option${isActive ? " is-active" : ""}`}
                        key={option.value}
                        onClick={() => {
                          setForm((current) => ({ ...current, status: option.value }));
                          setIsStageOpen(false);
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
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              placeholder="Capture context, blockers, and next best action."
              value={form.notes}
            />
          </div>
        </div>

        {feedback ? <div className="notice">{feedback}</div> : null}

        <div className="row-between">
          <Link className="button-ghost" href="/contacts">
            Back to contacts
          </Link>
          <button className="button" disabled={isPending} type="submit">
            {isPending ? "Saving..." : "Save contact"}
          </button>
        </div>
      </form>
    </div>
  );
}

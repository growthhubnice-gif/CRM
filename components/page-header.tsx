import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
}: PageHeaderProps) {
  return (
    <div className="surface-card fade-up">
      <div className="section-heading">
        <div>
          {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
          <h1 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)", marginTop: eyebrow ? 14 : 0 }}>
            {title}
          </h1>
          <p className="muted" style={{ maxWidth: 720, lineHeight: 1.75 }}>
            {description}
          </p>
        </div>

        {actionHref && actionLabel ? (
          <Link className="button" href={actionHref}>
            {actionLabel}
            <ArrowRight size={18} />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

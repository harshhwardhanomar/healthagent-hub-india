import Link from "next/link";
import SectionIcon, { SectionKey } from "@/components/SectionIcon";

export default function EmptyState({
  section,
  title,
  body,
  actionHref,
  actionLabel,
}: {
  section: SectionKey;
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <SectionIcon section={section} size="lg" />
      <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{body}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

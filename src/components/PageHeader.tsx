import SectionIcon, { SectionKey, sectionFromLabel } from "@/components/SectionIcon";

export default function PageHeader({
  title,
  subtitle,
  section,
}: {
  title: string;
  subtitle?: string;
  section?: SectionKey;
}) {
  const iconSection = section ?? sectionFromLabel(title);
  return (
    <div className="flex items-start gap-4">
      <SectionIcon section={iconSection} size="lg" className="mt-1" />
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-calm-900 md:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-3xl text-base leading-7 text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

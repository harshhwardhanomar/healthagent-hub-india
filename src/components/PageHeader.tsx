export default function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight text-calm-900 md:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="max-w-3xl text-[15px] leading-7 text-slate-500">
          {subtitle}
        </p>
      )}
    </div>
  );
}

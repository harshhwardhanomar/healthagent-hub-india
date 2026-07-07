import { MemberProvider } from "@/components/MemberContext";
import { I18nProvider } from "@/lib/i18n";
import AppShell from "@/components/AppShell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <I18nProvider>
      <MemberProvider>
        <AppShell>{children}</AppShell>
      </MemberProvider>
    </I18nProvider>
  );
}

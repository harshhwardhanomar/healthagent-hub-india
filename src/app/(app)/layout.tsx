import { MemberProvider } from "@/components/MemberContext";
import AppShell from "@/components/AppShell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MemberProvider>
      <AppShell>{children}</AppShell>
    </MemberProvider>
  );
}

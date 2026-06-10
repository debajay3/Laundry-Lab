import { LogoutButton } from "@/components/logout-button";

export function DeliveryShell({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName: string;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-lg font-bold text-primary">Laundry Lab</p>
            <p className="text-xs text-muted">Delivery · {userName}</p>
          </div>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-lg px-4 py-6">{children}</main>
    </div>
  );
}

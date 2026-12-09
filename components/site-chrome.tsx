import { SiteFooter } from "@/components/site-footer";
import { Navbar } from "@/components/Navbar";
import { MobilePrimaryNav } from "@/components/navigation/MobilePrimaryNav";
import { ToastHost } from "@/components/ui/toast-host";
import type { NavIdentity } from "@/lib/actions/profile";

export function SiteChrome({
  identity,
  children,
}: {
  identity: NavIdentity | null;
  children: React.ReactNode;
}) {
  return (
    <ToastHost>
      <div className="flex min-h-full flex-1 flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <Navbar identity={identity} />
        {children}
        <SiteFooter />
        <MobilePrimaryNav />
      </div>
    </ToastHost>
  );
}

import { Suspense } from "react";
import { DemoWalkthrough } from "@/components/demo/DemoWalkthrough";
import { MobileDemoNav } from "@/components/demo/MobileDemoNav";
import { SiteFooter } from "@/components/site-footer";
import { Navbar } from "@/components/Navbar";
import { ToastHost } from "@/components/ui/toast-host";
import { demoTourEnabled } from "@/lib/demo-tour";
import type { NavIdentity } from "@/lib/actions/profile";

export function SiteChrome({
  identity,
  children,
}: {
  identity: NavIdentity | null;
  children: React.ReactNode;
}) {
  const demo = demoTourEnabled();

  return (
    <ToastHost>
      <div className="flex min-h-full flex-1 flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <Navbar identity={identity} />
        <Suspense fallback={null}>
          <DemoWalkthrough enabled={demo} />
        </Suspense>
        {children}
        <SiteFooter />
        <MobileDemoNav enabled={demo} />
      </div>
    </ToastHost>
  );
}

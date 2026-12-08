"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { PledgeModal, type PledgeTarget } from "@/components/pledges/PledgeModal";
import { useToast } from "@/components/ui/toast-host";

type PledgeContextValue = {
  openPledge: (target: PledgeTarget) => void;
};

const PledgeContext = createContext<PledgeContextValue | null>(null);

export function usePledge() {
  const context = useContext(PledgeContext);
  if (!context) {
    throw new Error("usePledge must be used within PledgeHost.");
  }
  return context;
}

export function PledgeHost({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = useState<PledgeTarget | null>(null);
  const { toast } = useToast();

  const openPledge = useCallback((next: PledgeTarget) => {
    setTarget(next);
  }, []);

  const value = useMemo(() => ({ openPledge }), [openPledge]);

  return (
    <PledgeContext.Provider value={value}>
      {children}
      {target && (
        <PledgeModal
          target={target}
          onClose={() => setTarget(null)}
          onConfirmed={(message) => toast(message)}
        />
      )}
    </PledgeContext.Provider>
  );
}

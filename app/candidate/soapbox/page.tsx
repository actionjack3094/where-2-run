import type { Metadata } from "next";
import Link from "next/link";
import { SoapboxBuilder } from "@/app/candidate/soapbox/soapbox-builder";
import { loadSoapboxBuilderState } from "@/lib/actions/soapbox-builder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Candidate Soapbox Builder · WHERE 2 RUN",
  description: "Declare an exploratory candidacy and publish a three-plank platform.",
};

export default async function CandidateSoapboxPage(props: {
  searchParams: Promise<{ primary?: string }>;
}) {
  const { primary } = await props.searchParams;
  const state = await loadSoapboxBuilderState(primary ?? null);

  return (
    <main className="flex min-h-full w-full flex-1 flex-col bg-stone-50 text-stone-900">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10 pb-16">
        <header>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800">Candidate HQ</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-stone-900">
            Soapbox Builder
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
            Declare an exploratory run, publish three clear policy planks, and share a pledge link.
            Arena Rank starts at 1,200 and only moves from judged debates — core planks lock once you
            hold an open seat.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[11px] uppercase tracking-widest">
            <Link href="/dashboard" className="text-amber-800 hover:text-stone-900">
              Candidate HQ
            </Link>
            <Link href="/ballot" className="text-amber-800 hover:text-stone-900">
              My Ballot
            </Link>
          </div>
        </header>
        <SoapboxBuilder initial={state} />
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";

export function RequestFundingModal({
  open,
  onClose,
  districtLabel,
  candidateName,
  campaignUrl,
  poolUrl,
}: {
  open: boolean;
  onClose: () => void;
  districtLabel: string;
  candidateName?: string | null;
  campaignUrl: string;
  poolUrl: string;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  if (!open) return null;

  const campaignAsk = candidateName
    ? `Donate to my campaign for ${districtLabel}: ${campaignUrl}`
    : `Donate to this campaign for ${districtLabel}: ${campaignUrl}`;
  const poolAsk = `Fund the ${districtLabel} Primary Pool (60/25/15 progressive escrow): ${poolUrl}`;
  const sms = candidateName
    ? `Quick ask: support ${candidateName} in ${districtLabel}. ${campaignUrl}`
    : `Quick ask: help fund the ${districtLabel} primary pool. ${poolUrl}`;
  const email = `Subject: Help fund ${districtLabel}\n\n${campaignAsk}\n\nOr back the progressive pool:\n${poolAsk}`;
  const social = candidateName
    ? `Join me in backing ${candidateName} for ${districtLabel}. Arena Rank stays 100% insulated from dollars. ${campaignUrl}`
    : `Help fill the ${districtLabel} progressive primary pool before filing. ${poolUrl}`;

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-funding-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-500/30 bg-white p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-amber-800">Fundraising toolkit</p>
            <h2 id="request-funding-title" className="mt-2 font-display text-2xl text-stone-900">
              Request Funding / Share Link
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-[11px] uppercase tracking-widest text-stone-600 hover:text-stone-900"
          >
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          <CopyRow
            label="Donate to my campaign"
            value={campaignUrl}
            copied={copied === "campaign"}
            onCopy={() => void copy("campaign", campaignUrl)}
          />
          <CopyRow
            label={`Fund the ${districtLabel} Primary Pool`}
            value={poolUrl}
            copied={copied === "pool"}
            onCopy={() => void copy("pool", poolUrl)}
          />
        </div>

        <div className="mt-6 grid gap-3">
          <TemplateBlock title="SMS" body={sms} copied={copied === "sms"} onCopy={() => void copy("sms", sms)} />
          <TemplateBlock title="Email" body={email} copied={copied === "email"} onCopy={() => void copy("email", email)} />
          <TemplateBlock
            title="Social"
            body={social}
            copied={copied === "social"}
            onCopy={() => void copy("social", social)}
          />
        </div>
      </div>
    </div>
  );
}

function CopyRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-xl border border-amber-500/30 px-4 py-3">
      <p className="text-[11px] uppercase tracking-widest text-stone-600">{label}</p>
      <p className="mt-2 break-all text-sm text-stone-800">{value}</p>
      <button
        type="button"
        onClick={onCopy}
        className="mt-3 inline-flex rounded-md border border-amber-500/40 px-3 py-1.5 text-[11px] uppercase tracking-widest text-stone-700"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

function TemplateBlock({
  title,
  body,
  copied,
  onCopy,
}: {
  title: string;
  body: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-xl border border-stone-200 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-widest text-stone-600">{title} template</p>
        <button
          type="button"
          onClick={onCopy}
          className="text-[11px] uppercase tracking-widest text-amber-800"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-700">{body}</p>
    </div>
  );
}

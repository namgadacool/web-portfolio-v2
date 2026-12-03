import React from 'react';
import { AlertTriangle, Database, ExternalLink, Zap } from 'lucide-react';
import { formatRelativeTime } from './adminAnalytics';

/**
 * Shared Supabase 7-day keepalive and paused-database recovery banner.
 * Rendered on both the /admin auth gate (when Postgres is unreachable) and in Site Status.
 */
export default function SupabaseRecoveryBanner({
  isPaused,
  dbActionState,
  statusMessage = '',
  dashboardUrl,
  lastActivityIso,
  onWakeDatabase,
  onPingDatabase,
}) {
  const isWaking = dbActionState === 'waking';
  const isPinging = dbActionState === 'pinging';

  return (
    <section
      className={`rounded-xl border p-5 space-y-4 text-left ${
        isPaused
          ? 'bg-rose-950/25 border-rose-500/40'
          : 'bg-[var(--surface-elevated,#131722)] border-white/[0.08]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              isPaused
                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                : 'bg-indigo-500/15 text-indigo-300 border border-indigo-400/25'
            }`}
          >
            {isPaused ? <AlertTriangle className="w-4 h-4" /> : <Database className="w-4 h-4" />}
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#F1F5F9]">
              {isPaused
                ? 'Supabase Database Paused — Reactivate Now'
                : 'Supabase 7-Day Keepalive & Recovery'}
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5 max-w-2xl leading-relaxed">
              {isPaused
                ? 'Supabase Free Tier paused or could not reach the database. Reactivate directly via Management API (/api/supabase-reactivate) or open the Supabase project dashboard while auto-polling checks for recovery.'
                : 'Supabase Free Tier pauses after 7 consecutive days of zero queries. Ping manually below, rely on the 3-day Vercel Schedule keepalive (/api/keepalive), or reactivate a paused database.'}
            </p>
          </div>
        </div>

        <span
          className={`font-tabular-mono text-[10px] px-2.5 py-1 rounded-md font-semibold shrink-0 ${
            isPaused
              ? 'bg-rose-500/20 text-rose-300 border border-rose-400/25'
              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/20'
          }`}
        >
          {isPaused ? 'PAUSED / UNREACHABLE' : 'ACTIVE · TIMER RESET'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-[#0B0D12] border border-white/[0.07] p-3">
          <p className="text-[10px] text-[#7C8599]">Last DB Activity Ping</p>
          <p className="font-tabular-mono font-bold mt-0.5 text-[#F1F5F9]">
            {lastActivityIso ? formatRelativeTime(lastActivityIso) : 'No pings recorded'}
          </p>
        </div>
        <div className="rounded-lg bg-[#0B0D12] border border-white/[0.07] p-3">
          <p className="text-[10px] text-[#7C8599]">Auto-Keepalive Schedule</p>
          <p className="font-tabular-mono font-bold mt-0.5 text-indigo-300">
            Every 3 days (/api/keepalive)
          </p>
        </div>
        <div className="rounded-lg bg-[#0B0D12] border border-white/[0.07] p-3">
          <p className="text-[10px] text-[#7C8599]">Recovery Path</p>
          <p className="font-tabular-mono font-bold mt-0.5 text-[#CBD5E1]">
            Management API + Dashboard Fallback
          </p>
        </div>
      </div>

      {statusMessage && (
        <p className="rounded-lg bg-[#0B0D12] border border-white/10 px-3 py-2 text-xs text-[#CBD5E1]">
          {statusMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {isPaused ? (
          <button
            type="button"
            onClick={onWakeDatabase}
            disabled={isWaking}
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{isWaking ? 'Waking Supabase Project...' : 'Reactivate Supabase DB'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onPingDatabase}
            disabled={isPinging}
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>
              {isPinging
                ? 'Pinging DB...'
                : dbActionState === 'online'
                ? 'Timer Reset (Online ✓)'
                : 'Ping DB & Reset 7-Day Timer'}
            </span>
          </button>
        )}

        <a
          href={dashboardUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] py-2 rounded-lg bg-[#0B0D12] border border-white/10 hover:border-white/25 text-xs text-[#CBD5E1] no-underline transition-colors"
        >
          <span>Open Supabase Dashboard</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  EVENT_FRIENDLY_LABELS,
  formatClockTime,
  formatDayLabel,
  formatDuration,
  formatRelativeTime,
} from './adminAnalytics';

/**
 * Slide-over visitor journey drawer on desktop (tall sheet on compact touch screens)
 * displaying ranked active section dwell bars and chronological visitor event history.
 */
export default function VisitorInspectorDrawer({ session, events = [], isConverted = false, onClose }) {
  useEffect(() => {
    if (!session) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, onClose]);

  if (!session) return null;

  const rankedSections = session.rankedSections || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visitor #${session.visitorNum} Inspector`}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
      />
      <aside className="relative z-10 w-full sm:w-[440px] h-[88dvh] sm:h-full rounded-t-2xl sm:rounded-none bg-[var(--surface-elevated,#131722)] border-t sm:border-t-0 sm:border-l border-white/[0.1] p-5 overflow-y-auto space-y-5 text-[#F1F5F9]">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-tabular-mono text-xs font-bold text-indigo-300">
                Visitor #{session.visitorNum}
              </p>
              {session.isOnline && (
                <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                  ONLINE NOW
                </span>
              )}
              {isConverted && (
                <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                  HIGH INTENT
                </span>
              )}
            </div>
            <p className="text-sm font-bold mt-1">{session.loc?.full}</p>
            <p className="text-[11px] text-[#7C8599] mt-0.5">
              {session.device_type || 'desktop'} · {session.browser || 'Unknown'} /{' '}
              {session.os || 'Unknown'} · {formatDayLabel(session.started_at)}{' '}
              {formatClockTime(session.started_at)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close visitor inspector"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg bg-[#0B0D12] p-3 border border-white/[0.07]">
            <p className="text-[#7C8599] text-[10px]">Active Dwell</p>
            <p className="font-tabular-mono font-bold mt-0.5">
              {formatDuration(session.total_engaged_ms)}
            </p>
          </div>
          <div className="rounded-lg bg-[#0B0D12] p-3 border border-white/[0.07]">
            <p className="text-[#7C8599] text-[10px]">UTM / Source</p>
            <p className="font-tabular-mono font-bold mt-0.5 truncate">
              {session.utm_source || session.referrer_source || 'Direct'}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="font-tabular-mono text-[11px] uppercase tracking-wider text-[#7C8599]">
            Where They Stayed (Active Section Dwell)
          </p>
          {rankedSections.length > 0 ? (
            <div className="rounded-xl bg-[#0B0D12] border border-white/[0.07] p-3.5 space-y-2.5">
              {rankedSections.map((sec) => (
                <div key={sec.id} className="space-y-1">
                  <div className="flex justify-between text-xs gap-2">
                    <span className="text-[#E2E8F0] font-medium truncate">{sec.label}</span>
                    <span className="font-tabular-mono text-emerald-300 shrink-0">
                      {formatDuration(sec.ms)} ({sec.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full"
                      style={{ width: `${sec.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#7C8599]">No section dwell recorded yet.</p>
          )}
        </div>

        <div className="space-y-2.5">
          <p className="font-tabular-mono text-[11px] uppercase tracking-wider text-[#7C8599]">
            Journey Timeline ({events.length} events)
          </p>
          {events.length === 0 ? (
            <p className="text-xs text-[#7C8599]">No interaction events recorded for this session.</p>
          ) : (
            <div className="space-y-2">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg bg-[#0B0D12] border border-white/[0.07] p-3 text-xs space-y-1"
                >
                  <div className="flex justify-between gap-2 font-tabular-mono text-[10px] text-indigo-300">
                    <span>{EVENT_FRIENDLY_LABELS[ev.event_type] || ev.event_type}</span>
                    <span className="text-[#7C8599]">
                      {formatClockTime(ev.created_at)} · {formatRelativeTime(ev.created_at)}
                    </span>
                  </div>
                  <p className="text-[#E2E8F0] font-medium">
                    {ev.target_label || `/${ev.page}`}
                    {ev.duration_ms > 0 ? ` (${formatDuration(ev.duration_ms)})` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

import React from 'react';
import { Sparkles, Zap } from 'lucide-react';

/**
 * Fullscreen portal transition mask shown while preloading and swapping
 * between Business Mode (/business) and Creative Mode (/portfolio).
 */
const SwitchPortalOverlay = React.memo(({ transition }) => {
  if (!transition) return null;

  const isToCreative = transition.targetMode === 'creative';
  const isOut = transition.phase === 'out';
  const reducedMotion = Boolean(transition.reducedMotion);

  const curtainAnimationClass = reducedMotion
    ? isOut
      ? 'opacity-0 transition-opacity duration-150'
      : 'opacity-100 transition-opacity duration-150'
    : isOut
    ? 'portal-curtain-out'
    : 'portal-curtain-in';

  return (
    <div
      data-testid="switch-portal-overlay"
      data-target-mode={transition.targetMode}
      data-phase={transition.phase}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
      style={{
        '--ox': `${transition.originX}px`,
        '--oy': `${transition.originY}px`,
      }}
    >
      {!reducedMotion && (
        <div
          className="portal-shockwave fixed w-28 h-28 rounded-full border-2"
          style={{
            left: `${transition.originX}px`,
            top: `${transition.originY}px`,
            borderColor: isToCreative ? '#FF5E3A' : '#155EEF',
            boxShadow: isToCreative
              ? '0 0 42px rgba(255, 94, 58, 0.78), inset 0 0 22px rgba(255, 209, 71, 0.5)'
              : '0 0 42px rgba(21, 94, 239, 0.65), inset 0 0 24px rgba(59, 130, 246, 0.45)',
          }}
        />
      )}

      <div
        className={`fixed inset-0 flex items-center justify-center ${curtainAnimationClass} ${
          isToCreative ? 'bg-[#0C0E14] text-[#FAF8F5]' : 'bg-[#F7F7F5] text-[#111318]'
        }`}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: isToCreative
              ? 'radial-gradient(rgba(255,209,71,0.14) 1px, transparent 1px)'
              : 'radial-gradient(rgba(79,70,229,0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isToCreative
              ? 'radial-gradient(circle at 50% 50%, rgba(255, 94, 58, 0.22) 0%, rgba(255, 209, 71, 0.1) 36%, transparent 70%)'
              : 'radial-gradient(circle at 50% 50%, rgba(79, 70, 229, 0.14) 0%, rgba(56, 189, 248, 0.09) 38%, transparent 70%)',
          }}
        />

        <div
          className={`relative z-10 flex flex-col items-center text-center px-6 ${
            reducedMotion ? '' : 'portal-label-in'
          }`}
        >
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-tabular-mono font-semibold tracking-wider mb-4 ${
              isToCreative
                ? 'bg-[#FFD147] text-[#11131C] shadow-[0_0_28px_rgba(255,209,71,0.38)]'
                : 'bg-[#111318] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
            }`}
          >
            {isToCreative ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isToCreative ? 'Mode 02 · /portfolio' : 'Mode 01 · /business'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
              isToCreative ? 'font-syne-display text-[#FAF8F5]' : 'font-jakarta text-[#111318]'
            }`}
          >
            {isToCreative ? 'Creative Mode' : 'Business Mode'}
          </p>

          <p
            className={`mt-2 text-xs font-tabular-mono tracking-wider ${
              isToCreative ? 'text-[#CBD0E0]' : 'text-[#686C78]'
            }`}
          >
            {isToCreative
              ? 'Opening visual & campaign archive...'
              : 'Restoring executive & team profile...'}
          </p>

          <div
            className={`mt-6 w-48 sm:w-64 h-1 rounded-full overflow-hidden ${
              isToCreative ? 'bg-white/10' : 'bg-black/10'
            }`}
          >
            <div
              className={`h-full w-full ${reducedMotion ? '' : 'portal-bar-fill'} ${
                isToCreative
                  ? 'bg-gradient-to-r from-[#FF5E3A] via-[#FF9E44] to-[#FFD147]'
                  : 'bg-[#155EEF]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

export default SwitchPortalOverlay;

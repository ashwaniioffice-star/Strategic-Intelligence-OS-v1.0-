import React from 'react';
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { BoundedVerificationToastItem } from '../lib/boundedVerificationToastEngine';

export interface BoundedVerificationToastStackProps {
  toasts: BoundedVerificationToastItem[];
  onDismissToast: (toastId: string) => void;
  onInspectLoopHistory?: (toast: BoundedVerificationToastItem) => void;
  onRetriggerAgentLoop?: (agentNumber: number) => void;
}

export const BoundedVerificationToastStack: React.FC<BoundedVerificationToastStackProps> = ({
  toasts,
  onDismissToast,
  onInspectLoopHistory,
  onRetriggerAgentLoop,
}) => {
  const activeToasts = toasts.filter((t) => t.animationPhase !== 'DISMISSED');
  if (activeToasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Bounded Verification Loop Notifications"
      data-testid="bounded-verification-toast-stack"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {activeToasts.map((toast) => {
        const isEscalated = toast.outcome === 'ESCALATED_TO_HUMAN';
        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            data-testid="bounded-verification-toast"
            data-animation-phase={toast.animationPhase}
            className={`pointer-events-auto rounded-xl border shadow-2xl p-4 space-y-3 transform ${toast.cssTransitionClasses} ${
              isEscalated
                ? 'bg-slate-950 border-amber-500/80 text-white'
                : 'bg-slate-950 border-emerald-500/80 text-white'
            }`}
          >
            {/* Header Row: Status Icon + Agent Badge + Dismiss Button */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                    isEscalated
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}
                >
                  {isEscalated ? (
                    <ShieldAlert className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold whitespace-nowrap">
                      Agent {toast.agentNumber}
                    </span>
                    <span className="text-slate-300 font-semibold truncate">
                      {toast.agentName}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-400 tabular-nums whitespace-nowrap">
                      {toast.latencyMs}ms
                    </span>
                  </div>

                  <h3
                    data-testid="bounded-toast-headline"
                    className="text-xs font-bold text-white mt-1 leading-snug"
                  >
                    {toast.headline}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                aria-label="Dismiss bounded verification toast"
                data-testid="dismiss-bounded-toast-btn"
                onClick={() => onDismissToast(toast.id)}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bounded Iteration Progress Bar & Test Badges */}
            <div className="space-y-1.5 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                <span className="text-emerald-300 font-semibold whitespace-nowrap">
                  Bounded Loop: Iteration {toast.iteration}/{toast.maxIterations}
                </span>
                <span className="text-slate-400 whitespace-nowrap truncate">
                  {toast.remainingIterations} left · {toast.assignedModel}
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-500 ease-out rounded-full"
                  style={{ width: `${Math.min(100, toast.boundedUtilizationPct)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[10px]">
                <span className="text-emerald-400 font-semibold">
                  Targeted: {toast.targetedTestResult} · Regression: {toast.regressionTestResult}
                </span>
                <span className="text-blue-300 truncate">{toast.baselineComparisonDelta}</span>
              </div>
            </div>

            {/* Summary & 8-Stage Verification Strip */}
            <div className="space-y-1.5 text-xs">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {toast.implementedChange}
              </p>

              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                {toast.pipelineStagesCompleted.map((stage) => (
                  <span
                    key={stage}
                    className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-emerald-300 whitespace-nowrap"
                  >
                    ✓ {stage}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] text-slate-400 truncate">
                Target: <strong className="text-slate-200">{toast.companyName}</strong>
              </span>

              <div className="flex items-center gap-2 shrink-0">
                {onRetriggerAgentLoop && (
                  <button
                    type="button"
                    data-testid="toast-retrigger-loop-btn"
                    onClick={() => onRetriggerAgentLoop(toast.agentNumber)}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Next Loop</span>
                  </button>
                )}

                {onInspectLoopHistory && (
                  <button
                    type="button"
                    data-testid="toast-inspect-loop-btn"
                    onClick={() => onInspectLoopHistory(toast)}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Inspect Loop Log</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

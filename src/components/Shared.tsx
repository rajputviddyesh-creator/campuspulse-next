import { AlertTriangle, CheckCircle2, Timer, XCircle, Cpu } from 'lucide-react';
import type { Institution, PriorityLevel, StatusHistoryEntry, TicketStatus } from '../types';
import { INSTITUTION_DETAILS } from '../types';
import { PRIORITY_DOT, PRIORITY_STYLES, STATUS_STYLES } from '../lib/uiMaps';
import { formatDateTime } from '../lib/reportUtils';

export function CampusPulseLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const icon = size === 'lg' ? 'h-5 w-5' : size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5';
  return (
    <div className="relative flex items-center gap-2.5">
      <div
        className={`relative flex ${box} items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 text-white shadow-sm shadow-indigo-500/25`}
      >
        <Cpu className={icon} aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
        </span>
      </div>
      <div className="text-left">
        <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
          Campus<span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Pulse</span>
        </span>
        <span className="block text-[10px] font-medium tracking-wider text-slate-500 dark:text-slate-400">
          NMIET • NCER
        </span>
      </div>
    </div>
  );
}

export function InstitutionBadge({ institution }: { institution: Institution | 'Shared' | 'All' }) {
  if (institution === 'Shared' || institution === 'All') {
    return (
      <span className="inline-flex items-center rounded-full border border-slate-400/30 bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
        {institution === 'All' ? 'NMIET & NCER' : 'Shared Campus'}
      </span>
    );
  }
  const info = INSTITUTION_DETAILS[institution];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${info.badgeClass}`}>
      {info.code}
    </span>
  );
}

export function PriorityBadge({ level, score }: { level: PriorityLevel; score?: number }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_STYLES[level]}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[level]}`} />
      {level}
      {typeof score === 'number' && <span className="font-mono text-[11px] opacity-85">{score}/100</span>}
    </span>
  );
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

const TIMELINE_STEPS: Array<{ label: TicketStatus; description: string }> = [
  { label: 'Received', description: 'Report logged & scored by Priority Engine' },
  { label: 'In Progress', description: 'Assigned department actively resolving' },
  { label: 'Resolved', description: 'Issue fixed, verified & closed' },
];

export function StatusTimeline({
  status,
  createdAt,
  updatedAt,
  history,
}: {
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  history?: StatusHistoryEntry[];
}) {
  const currentIndex = TIMELINE_STEPS.findIndex((s) => s.label === status);

  return (
    <ol className="space-y-0" aria-label="Ticket status timeline">
      {TIMELINE_STEPS.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        const isLast = i === TIMELINE_STEPS.length - 1;
        const entry = history?.find((h) => h.status === step.label);
        const timeText = entry
          ? formatDateTime(entry.timestamp)
          : current
            ? formatDateTime(i === 0 ? createdAt : updatedAt)
            : null;

        return (
          <li key={step.label} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-[11px] top-6 h-full w-0.5 ${
                  done ? 'bg-gradient-to-b from-emerald-400 to-[#00E5FF]' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            )}
            <span className="relative z-10 flex h-6 w-6 flex-none items-center justify-center">
              {done && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              {current && (
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${
                    status === 'Resolved'
                      ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                      : 'bg-gradient-to-br from-[#00E5FF] to-[#8B5CF6] text-[#070B18] shadow-[0_0_14px_rgba(0,229,255,0.5)]'
                  }`}
                >
                  {status === 'Resolved' ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Timer className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              )}
              {!done && !current && (
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full border-2 border-slate-300 bg-white dark:border-slate-600 dark:bg-[#070B18]"
                />
              )}
            </span>
            <div className="pt-0.5">
              <p
                className={`text-sm font-semibold ${
                  done || current ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {step.label}
                {current && (
                  <span className="ml-2 rounded-md bg-[#00E5FF]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-[#00E5FF]">
                    Current
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{entry?.note ?? step.description}</p>
              {timeText && <p className="mt-0.5 font-mono text-[11px] text-slate-400">{timeText}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Alert({
  title,
  children,
  variant,
  onClose,
}: {
  title: string;
  children?: React.ReactNode;
  variant: 'success' | 'error' | 'info';
  onClose?: () => void;
}) {
  const config = {
    success: {
      icon: CheckCircle2,
      classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
      iconColor: 'text-emerald-500',
    },
    error: {
      icon: XCircle,
      classes: 'border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-200',
      iconColor: 'text-red-500',
    },
    info: {
      icon: AlertTriangle,
      classes: 'border-[#00E5FF]/30 bg-[#00E5FF]/10 text-cyan-900 dark:text-cyan-100',
      iconColor: 'text-[#00E5FF]',
    },
  }[variant];
  const Icon = config.icon;
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-xl border p-4 ${config.classes}`}>
      <Icon className={`mt-0.5 h-5 w-5 flex-none ${config.iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 opacity-90">{children}</div>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="flex-none rounded p-0.5 opacity-60 hover:opacity-100"
        >
          <XCircle className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-red-500">
      {message}
    </p>
  );
}

import {
  Zap,
  Droplets,
  Wifi,
  Presentation,
  FlaskConical,
  Armchair,
  Sparkles,
  Bath,
  UtensilsCrossed,
  BedDouble,
  Car,
  HelpCircle,
} from 'lucide-react';
import type { IssueCategory, PriorityLevel, TicketStatus } from '../types';

export const CATEGORY_ICONS: Record<IssueCategory, typeof Wifi> = {
  Electrical: Zap,
  Plumbing: Droplets,
  'Wi-Fi': Wifi,
  Classroom: Presentation,
  Laboratory: FlaskConical,
  Furniture: Armchair,
  Cleaning: Sparkles,
  Washroom: Bath,
  Canteen: UtensilsCrossed,
  Hostel: BedDouble,
  Parking: Car,
  Other: HelpCircle,
};

export const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  Critical: 'border-red-500/40 bg-red-500/15 text-red-400 dark:text-red-300',
  High: 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300',
  Medium: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:text-[#00E5FF]',
  Low: 'border-slate-400/40 bg-slate-500/15 text-slate-600 dark:text-slate-300',
};

export const PRIORITY_DOT: Record<PriorityLevel, string> = {
  Critical: 'bg-red-500 shadow-[0_0_8px_#ef4444]',
  High: 'bg-amber-500 shadow-[0_0_8px_#f59e0b]',
  Medium: 'bg-[#00E5FF] shadow-[0_0_8px_#00E5FF]',
  Low: 'bg-slate-400',
};

export const STATUS_STYLES: Record<TicketStatus, string> = {
  Received: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-[#00E5FF]',
  'In Progress': 'border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-[#8B5CF6]',
  Resolved: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

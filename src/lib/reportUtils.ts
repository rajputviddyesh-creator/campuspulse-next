import type { Ticket, TicketStats } from '../types';

export function computeStats(tickets: Ticket[]): TicketStats {
  const total = tickets.length;
  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved');
  const resolved = resolvedTickets.length;
  const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
  const critical = tickets.filter((t) => t.priorityLevel === 'Critical' && t.status !== 'Resolved').length;
  const pending = total - resolved;

  let avgResolutionHours = 0;
  if (resolvedTickets.length > 0) {
    const totalHours = resolvedTickets.reduce((acc, t) => {
      const start = new Date(t.createdAt).getTime();
      const end = new Date(t.resolvedAt ?? t.updatedAt).getTime();
      const diff = Math.max(0, (end - start) / 3_600_000);
      return acc + diff;
    }, 0);
    avgResolutionHours = Math.round((totalHours / resolvedTickets.length) * 10) / 10;
  }

  return { total, pending, inProgress, critical, resolved, avgResolutionHours };
}

export interface CountEntry {
  name: string;
  count: number;
}

export function countByCategory(tickets: Ticket[]): CountEntry[] {
  const counts = new Map<string, number>();
  for (const t of tickets) {
    counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function countByPriority(tickets: Ticket[]): Array<{ name: string; count: number; fill: string }> {
  const order: Array<{ level: Ticket['priorityLevel']; fill: string }> = [
    { level: 'Critical', fill: '#EF4444' },
    { level: 'High', fill: '#F59E0B' },
    { level: 'Medium', fill: '#00E5FF' },
    { level: 'Low', fill: '#64748B' },
  ];
  return order.map(({ level, fill }) => ({
    name: level,
    count: tickets.filter((t) => t.priorityLevel === level).length,
    fill,
  }));
}

export function compareInstitutions(tickets: Ticket[]): Array<{
  metric: string;
  NMIET: number;
  NCER: number;
}> {
  const nmiet = tickets.filter((t) => t.institution === 'NMIET');
  const ncer = tickets.filter((t) => t.institution === 'NCER');
  return [
    { metric: 'Total', NMIET: nmiet.length, NCER: ncer.length },
    {
      metric: 'Open',
      NMIET: nmiet.filter((t) => t.status !== 'Resolved').length,
      NCER: ncer.filter((t) => t.status !== 'Resolved').length,
    },
    {
      metric: 'Critical',
      NMIET: nmiet.filter((t) => t.priorityLevel === 'Critical').length,
      NCER: ncer.filter((t) => t.priorityLevel === 'Critical').length,
    },
    {
      metric: 'Resolved',
      NMIET: nmiet.filter((t) => t.status === 'Resolved').length,
      NCER: ncer.filter((t) => t.status === 'Resolved').length,
    },
  ];
}

export function departmentPerformance(tickets: Ticket[]): Array<{
  department: string;
  total: number;
  resolved: number;
  rate: number;
}> {
  const map = new Map<string, { total: number; resolved: number }>();
  for (const t of tickets) {
    const cur = map.get(t.department) ?? { total: 0, resolved: 0 };
    cur.total += 1;
    if (t.status === 'Resolved') cur.resolved += 1;
    map.set(t.department, cur);
  }
  return [...map.entries()]
    .map(([department, v]) => ({
      department,
      total: v.total,
      resolved: v.resolved,
      rate: Math.round((v.resolved / v.total) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}

const PRIORITY_ORDER: Record<Ticket['priorityLevel'], number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export function sortByPriorityDesc(tickets: Ticket[]): Ticket[] {
  return [...tickets].sort(
    (a, b) => PRIORITY_ORDER[b.priorityLevel] - PRIORITY_ORDER[a.priorityLevel] || b.priority - a.priority,
  );
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

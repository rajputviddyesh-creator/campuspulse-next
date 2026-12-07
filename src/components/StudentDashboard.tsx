import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Cpu,
  ListChecks,
  MapPin,
  Send,
  ShieldAlert,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { INSTITUTIONS, INSTITUTION_DETAILS, ISSUE_CATEGORIES, SEVERITIES, URGENCIES } from '../types';
import type {
  CampusLocation,
  Institution,
  IssueCategory,
  IssueReportInput,
  PriorityResult,
  Severity,
  Ticket,
  Urgency,
} from '../types';
import { calculatePriority } from '../lib/priority';
import { MAX_DESCRIPTION_LENGTH, sanitizeReport, validateIssueReport } from '../lib/validation';
import { CATEGORY_ICONS } from '../lib/uiMaps';
import { formatRelativeTime } from '../lib/reportUtils';
import { Alert, FieldError, InstitutionBadge, PriorityBadge, StatusBadge } from './Shared';

interface StudentDashboardProps {
  selectedCampus: Institution;
  locations: CampusLocation[];
  tickets: Ticket[];
  preselectedLocationId?: string | null;
  onClearPreselectedLocation: () => void;
  onOpenMapPicker: () => void;
  onSubmit: (report: IssueReportInput) => Ticket;
  onTrackTicket: (ticketId: string) => void;
}

type FormState = {
  institution: Institution;
  category: IssueCategory | '';
  locationId: string;
  building: string;
  roomNumber: string;
  description: string;
  severity: Severity | '';
  urgency: Urgency;
  affectedPeople: string;
  safetyRisk: boolean;
  reporterName: string;
  photos: string[];
};

export function StudentDashboard({
  selectedCampus,
  locations,
  tickets,
  preselectedLocationId,
  onClearPreselectedLocation,
  onOpenMapPicker,
  onSubmit,
  onTrackTicket,
}: StudentDashboardProps) {
  const preselectedLoc = useMemo(
    () => locations.find((l) => l.id === preselectedLocationId),
    [locations, preselectedLocationId],
  );

  const [form, setForm] = useState<FormState>(() => ({
    institution: preselectedLoc && preselectedLoc.institution !== 'Shared' ? preselectedLoc.institution : selectedCampus,
    category: '',
    locationId: preselectedLoc?.id ?? '',
    building: preselectedLoc?.name ?? '',
    roomNumber: '',
    description: '',
    severity: '',
    urgency: 'Normal',
    affectedPeople: '1',
    safetyRisk: false,
    reporterName: '',
    photos: [],
  }));

  const [errors, setErrors] = useState<Partial<Record<keyof IssueReportInput, string>>>({});
  const [submitted, setSubmitted] = useState<Ticket | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'submit' | 'my-tickets'>('submit');

  const filteredLocations = useMemo(
    () => locations.filter((l) => l.institution === form.institution || l.institution === 'Shared'),
    [locations, form.institution],
  );

  // Live transparent rule-based priority preview
  const preview: PriorityResult | null = useMemo(() => {
    if (!form.category || !form.severity) return null;
    return calculatePriority(
      {
        institution: form.institution,
        category: form.category,
        severity: form.severity,
        urgency: form.urgency,
        safetyRisk: form.safetyRisk,
        affectedPeople: Math.max(1, Number.parseInt(form.affectedPeople, 10) || 1),
        building: form.building,
        roomNumber: form.roomNumber,
      },
      tickets,
    );
  }, [form, tickets]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSubmitted(null);
  }

  function handleLocationSelect(locId: string) {
    const loc = locations.find((l) => l.id === locId);
    setForm((prev) => ({
      ...prev,
      locationId: locId,
      building: loc ? loc.name : prev.building,
      institution: loc && loc.institution !== 'Shared' ? loc.institution : prev.institution,
    }));
    setErrors((prev) => ({ ...prev, building: undefined }));
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 3 - form.photos.length);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({
            ...prev,
            photos: [...prev.photos, reader.result as string].slice(0, 3),
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  }

  function removePhoto(index: number) {
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    const selectedLoc = locations.find((l) => l.id === form.locationId);
    const raw = {
      ...form,
      affectedPeople: form.affectedPeople,
      coordinates: selectedLoc ? { lat: selectedLoc.lat, lng: selectedLoc.lng } : undefined,
    };

    const result = validateIssueReport(raw as Record<string, unknown>);
    if (!result.valid) {
      setErrors(result.errors);
      setSubmitError('Please review the highlighted fields before submitting.');
      return;
    }

    const created = onSubmit(sanitizeReport(raw as Record<string, unknown>));
    setSubmitted(created);
    onClearPreselectedLocation();
    setForm({
      institution: form.institution,
      category: '',
      locationId: '',
      building: '',
      roomNumber: '',
      description: '',
      severity: '',
      urgency: 'Normal',
      affectedPeople: '1',
      safetyRisk: false,
      reporterName: form.reporterName,
      photos: [],
    });
    setErrors({});
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#00E5FF]">
            Student Command Portal
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Report &amp; Manage Campus Issues
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select NMIET or NCER, pinpoint the exact campus facility, and let the transparent Priority Engine route
            your ticket.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white/70 p-1 dark:border-slate-700/70 dark:bg-[#101B35]/70">
          <button
            type="button"
            onClick={() => setActiveSubTab('submit')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'submit'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] text-[#070B18]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            New Report
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('my-tickets')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
              activeSubTab === 'my-tickets'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] text-[#070B18]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            All Campus Tickets ({tickets.length})
          </button>
        </div>
      </div>

      {submitted && (
        <div className="mt-6">
          <Alert title={`Ticket ${submitted.id} logged successfully`} variant="success">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                Scored <strong className="font-mono">{submitted.priority}/100</strong> ({submitted.priorityLevel}) and
                routed to <strong>{submitted.department}</strong>.
              </p>
              <button
                type="button"
                onClick={() => onTrackTicket(submitted.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Track Ticket <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </Alert>
        </div>
      )}

      {activeSubTab === 'submit' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Institution Selection */}
            <div className="glass-card p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                1. Select Institution
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {INSTITUTIONS.map((inst) => {
                  const info = INSTITUTION_DETAILS[inst];
                  const active = form.institution === inst;
                  return (
                    <button
                      key={inst}
                      type="button"
                      onClick={() => {
                        update('institution', inst);
                        update('locationId', '');
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        active
                          ? inst === 'NMIET'
                            ? 'border-[#00E5FF] bg-[#00E5FF]/10 shadow-[0_0_18px_rgba(0,229,255,0.18)]'
                            : 'border-[#8B5CF6] bg-[#8B5CF6]/15 shadow-[0_0_18px_rgba(139,92,246,0.18)]'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700/80 dark:bg-[#070B18]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold text-slate-900 dark:text-white">{inst}</span>
                        {active && <CheckCircle2 className="h-4 w-4 text-[#00E5FF]" />}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{info.fullName}</p>
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.institution} />
            </div>

            {/* Category Selection */}
            <div className="glass-card p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                2. Issue Category
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ISSUE_CATEGORIES.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat];
                  const active = form.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => update('category', cat)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-cyan-900 dark:text-[#00E5FF]'
                          : 'border-slate-200 bg-white/50 text-slate-600 hover:border-cyan-400/50 dark:border-slate-700/80 dark:bg-[#070B18]/40 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.category} />
            </div>

            {/* Campus Location */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  3. Exact Campus Location
                </h2>
                <button
                  type="button"
                  onClick={onOpenMapPicker}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-[#00E5FF]/20 dark:text-[#00E5FF]"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Select on Interactive Map
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="location-select" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Campus Building / Facility
                  </label>
                  <select
                    id="location-select"
                    value={form.locationId}
                    onChange={(e) => handleLocationSelect(e.target.value)}
                    className="input-cyber mt-1.5"
                  >
                    <option value="">-- Choose verified/configured facility --</option>
                    {filteredLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        [{loc.institution}] {loc.name} ({loc.buildingCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="building-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Building / Area Name
                  </label>
                  <input
                    id="building-input"
                    type="text"
                    value={form.building}
                    onChange={(e) => update('building', e.target.value)}
                    placeholder="e.g., NMIET Academic Wing A"
                    className="input-cyber mt-1.5"
                  />
                  <FieldError message={errors.building} />
                </div>
              </div>

              <div>
                <label htmlFor="room-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Room / Floor / Exact Spot
                </label>
                <input
                  id="room-input"
                  type="text"
                  value={form.roomNumber}
                  onChange={(e) => update('roomNumber', e.target.value)}
                  placeholder="e.g., Lab 202, 2nd Floor North Corridor, Near Counter 2"
                  className="input-cyber mt-1.5"
                />
                <FieldError message={errors.roomNumber} />
              </div>
            </div>

            {/* Description & Photos */}
            <div className="glass-card p-6 space-y-4">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                4. Issue Details &amp; Evidence
              </h2>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="desc-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Detailed Description
                  </label>
                  <span className="font-mono text-[11px] text-slate-400">
                    {form.description.length}/{MAX_DESCRIPTION_LENGTH}
                  </span>
                </div>
                <textarea
                  id="desc-input"
                  rows={4}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  placeholder="Describe what happened, equipment affected, and any immediate hazards..."
                  className="input-cyber mt-1.5"
                />
                <FieldError message={errors.description} />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Attach Photographs (Optional, max 3)
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {form.photos.length < 3 && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-xs font-semibold text-slate-600 transition-colors hover:border-[#00E5FF] hover:text-[#00E5FF] dark:border-slate-700 dark:text-slate-300">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Upload Photo
                      <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="sr-only" />
                    </label>
                  )}
                  {form.photos.map((src, idx) => (
                    <div key={idx} className="group relative h-16 w-16 overflow-hidden rounded-xl border border-slate-700">
                      <img src={src} alt={`Issue upload ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        aria-label="Remove photo"
                        className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Severity, Urgency, Impact & Reporter */}
            <div className="glass-card p-6 space-y-5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                5. Severity, Urgency &amp; Impact
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Severity</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {SEVERITIES.map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => update('severity', sev)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          form.severity === sev
                            ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-cyan-900 dark:text-[#00E5FF]'
                            : 'border-slate-200 dark:border-slate-700/80 dark:text-slate-300'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.severity} />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Urgency</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {URGENCIES.map((urg) => (
                      <button
                        key={urg}
                        type="button"
                        onClick={() => update('urgency', urg)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          form.urgency === urg
                            ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-violet-900 dark:text-[#C4B5FD]'
                            : 'border-slate-200 dark:border-slate-700/80 dark:text-slate-300'
                        }`}
                      >
                        {urg}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.urgency} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="affected-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Estimated People Affected
                  </label>
                  <input
                    id="affected-input"
                    type="number"
                    min={1}
                    max={5000}
                    value={form.affectedPeople}
                    onChange={(e) => update('affectedPeople', e.target.value)}
                    className="input-cyber mt-1.5"
                  />
                  <FieldError message={errors.affectedPeople} />
                </div>

                <div>
                  <label htmlFor="reporter-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Your Name (Display Name)
                  </label>
                  <input
                    id="reporter-input"
                    type="text"
                    value={form.reporterName}
                    onChange={(e) => update('reporterName', e.target.value)}
                    placeholder="e.g., Aarav Kulkarni"
                    className="input-cyber mt-1.5"
                  />
                  <FieldError message={errors.reporterName} />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3.5">
                <input
                  type="checkbox"
                  checked={form.safetyRisk}
                  onChange={(e) => update('safetyRisk', e.target.checked)}
                  className="h-4 w-4 accent-red-500"
                />
                <ShieldAlert className="h-5 w-5 flex-none text-red-500" aria-hidden="true" />
                <div>
                  <span className="block text-xs font-bold text-red-600 dark:text-red-400">
                    Safety / Physical Hazard Risk
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Flag if this involves exposed wiring, flooding, structural damage, or injury risk (+25 pts).
                  </span>
                </div>
              </label>
            </div>

            {submitError && <Alert title={submitError} variant="error" />}

            <button type="submit" className="btn-cyber w-full py-3.5 text-base">
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Campus Issue Ticket
            </button>
          </form>

          {/* Live Rule-Based Priority Engine Sidebar */}
          <aside className="space-y-5">
            <div className="glass-card sticky top-24 p-6">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-[#00E5FF]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Smart Priority Engine
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Transparent rule-based scoring (0–100) computed live from your inputs.
              </p>

              {preview ? (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#060913]/70">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400">Computed Score</span>
                        <p className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
                          {preview.score}
                          <span className="text-sm font-normal text-slate-400">/100</span>
                        </p>
                      </div>
                      <PriorityBadge level={preview.level} />
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${preview.score}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Auto-Routed Department</p>
                    <p className="mt-1 rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-2 text-xs font-bold text-violet-800 dark:text-[#C4B5FD]">
                      {preview.department}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <ListChecks className="h-4 w-4 text-[#00E5FF]" />
                      Score Breakdown
                    </p>
                    <ul className="mt-2 space-y-2">
                      {preview.factors.map((f, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between rounded-lg bg-slate-100/80 px-3 py-1.5 text-xs dark:bg-[#070B18]/60"
                        >
                          <span className="text-slate-700 dark:text-slate-300">{f.label}</span>
                          <span className="font-mono font-bold text-[#00E5FF]">+{f.points}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
                  <Cpu className="mx-auto h-8 w-8 text-slate-400 opacity-50" />
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Select an <strong>Issue Category</strong> and <strong>Severity</strong> to see the live priority
                    calculation.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      ) : (
        /* Submitted Complaints List */
        <div className="mt-8 space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="glass-card-hover flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#00E5FF]">{t.id}</span>
                  <InstitutionBadge institution={t.institution} />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {t.category} — {t.building} ({t.roomNumber})
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{t.description}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Reported by {t.reporterName} • {formatRelativeTime(t.createdAt)} • {t.department}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <PriorityBadge level={t.priorityLevel} score={t.priority} />
                <StatusBadge status={t.status} />
                <button
                  type="button"
                  onClick={() => onTrackTicket(t.id)}
                  className="btn-ghost-cyber px-3 py-1.5 text-xs"
                >
                  Track
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

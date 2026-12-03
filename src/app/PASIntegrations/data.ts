// Mock data for the PAS Integrations portal (SUN / EPM).
// Deterministic per date (seeded), so the same date always shows the same data.
// To use real data, replace buildDay() with a call to the client's API.

export type Status = 'ok' | 'warning' | 'error' | 'processing';
export type Dest = 'SUN' | 'EPM';
export type StepState = 'done' | 'running' | 'failed' | 'waiting';
export type Channel = 'SFTP' | 'API' | 'Manual';

export interface Integration {
  id: string;
  name: string;
  system: string;
  dest: Dest[];
  templates: string[];
  expectedBy: string;
}

export interface Property {
  id: string;
  code: string;
  name: string;
  integrations: string[];
}

export interface Step {
  key: string;
  label: string;
  state: StepState;
  at?: string;
  detail?: string;
}

export interface FileRecord {
  id: string;
  date: string; // business date YYYY-MM-DD
  propertyId: string;
  integrationId: string;
  name: string;
  sizeKb: number;
  rows: number;
  uploadedAt: string; // YYYY-MM-DDTHH:mm
  uploadedBy: string;
  channel: Channel;
  status: Status;
  steps: Step[];
  message?: string;
  version: number;
}

export interface Activity {
  id: string;
  at: string;
  user: string;
  action: 'upload' | 'reupload' | 'delete' | 'error' | 'processed';
  fileName: string;
  propertyId: string;
  integrationId: string;
  note?: string;
}

export const CLIENTS = [
  { id: 'resort', name: 'Resort Group (demo)' },
  { id: 'hoteles', name: 'Pacific Hotels (demo)' },
];

export const INTEGRATIONS: Integration[] = [
  {
    id: 'opera',
    name: 'Opera',
    system: 'Hotel PMS',
    dest: ['SUN', 'EPM'],
    templates: ['trial_balance_{c}_{d}.xml', 'manager_report_{c}_{d}.xml', 'stat_dmy_{c}_{d}.xml', '{c}_{d}_AllOpera.csv'],
    expectedBy: '06:00',
  },
  {
    id: 'agilysys',
    name: 'Agilysys',
    system: 'Point of sale',
    dest: ['SUN'],
    templates: ['GL_GeneralLedger_{c}_{d}.txt', '{c}_{d}_AllAgilysys.csv'],
    expectedBy: '06:30',
  },
  {
    id: 'jonas',
    name: 'Jonas',
    system: 'Club / Golf',
    dest: ['SUN', 'EPM'],
    templates: ['{d}AUDIT.TXT', 'Golf_Rounds_{d}.xlsx'],
    expectedBy: '07:00',
  },
  {
    id: 'spasoft',
    name: 'SpaSoft',
    system: 'Spa',
    dest: ['SUN'],
    templates: ['spa_revenue_{d}.xlsx'],
    expectedBy: '07:00',
  },
  {
    id: 'dockwa',
    name: 'Dockwa',
    system: 'Marina',
    dest: ['SUN'],
    templates: ['accrual_accounting_report_{c}_{d}.csv', 'reservations_{c}_{d}.csv'],
    expectedBy: '07:00',
  },
  {
    id: 'adp',
    name: 'ADP Payroll',
    system: 'Payroll',
    dest: ['SUN'],
    templates: ['payroll_journal_{c}_{d}.csv'],
    expectedBy: '08:00',
  },
  {
    id: 'unifocus',
    name: 'UniFocus',
    system: 'Labor / hours',
    dest: ['EPM'],
    templates: ['labor_hours_{c}_{d}.csv', 'daily_labor_summary_{d}.xlsx'],
    expectedBy: '08:00',
  },
];

export const PROPERTIES: Property[] = [
  { id: 'p100', code: '100', name: 'Harborside', integrations: ['opera', 'agilysys', 'jonas', 'spasoft', 'dockwa', 'adp', 'unifocus'] },
  { id: 'p200', code: '200', name: 'Beach Club', integrations: ['opera', 'agilysys', 'spasoft', 'adp', 'unifocus'] },
  { id: 'p300', code: '300', name: 'Golf & Country', integrations: ['agilysys', 'jonas', 'adp', 'unifocus'] },
  { id: 'p400', code: '400', name: 'Marina Village', integrations: ['opera', 'agilysys', 'dockwa', 'adp'] },
  { id: 'p500', code: '500', name: 'Spa Resort', integrations: ['opera', 'spasoft', 'adp', 'unifocus'] },
];

export const DOCUMENTS = [
  { name: 'SOP – Opera → SUN / EPM integration', type: 'docx', updated: '2026-11-18' },
  { name: 'SOP – Agilysys → SUN integration', type: 'docx', updated: '2026-10-02' },
  { name: 'SOP – Jonas → SUN / EPM integration', type: 'docx', updated: '2026-09-27' },
  { name: 'SOP – ADP Payroll → SUN integration', type: 'docx', updated: '2026-11-05' },
  { name: 'SOP – UniFocus → EPM integration', type: 'docx', updated: '2026-08-14' },
  { name: 'Quick guide: how to re-upload a file', type: 'pdf', updated: '2026-11-30' },
  { name: 'SUN account mapping table', type: 'xlsx', updated: '2026-12-01' },
];

export const STATUS_LABEL: Record<Status, string> = {
  ok: 'Processed',
  warning: 'Warnings',
  error: 'Error',
  processing: 'Processing',
};

const ERRORS: Record<string, string[]> = {
  validation: [
    "Invalid header: expected column 'ACCOUNT_CODE' on line 1.",
    "The file's business date does not match the matrix date.",
  ],
  dataflow: [
    'Account 4010-200 has no mapping in the SUN conversion table.',
    "Department 'F&B-07' does not exist in the cross-reference table.",
  ],
  workflow: [
    "The client's API returned 504 (timeout) after 3 retries.",
    'The approval workflow was rejected by the accounting reviewer.',
  ],
  load: [
    'SUN rejected the journal: period 012/2026 is closed.',
    "EPM: member 'DEPT-ZZ' does not exist in the Department dimension.",
  ],
};

const WARNINGS = [
  '3 records with a zero amount were skipped.',
  'Debits and credits balanced with a 0.01 rounding.',
  '2 accounts used the default mapping (9999).',
];

export const integrationById = (id: string) => INTEGRATIONS.find((i) => i.id === id)!;
export const propertyById = (id: string) => PROPERTIES.find((p) => p.id === id)!;

export function stepDefs(dest: Dest[]): Omit<Step, 'state'>[] {
  return [
    { key: 'received', label: 'File received' },
    { key: 'validation', label: 'Format validation' },
    { key: 'dataflow', label: 'Dataflow (transform & mapping)' },
    { key: 'workflow', label: 'Workflow / client API' },
    { key: 'load', label: `Load into ${dest.join(' and ')}` },
  ];
}

// ── date helpers (all UTC to avoid timezone drift) ─────────────────────
export function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function fmtDate(date: string, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-US', { ...opts, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}

export function fmtStamp(stamp: string) {
  const [d, t] = stamp.split('T');
  const [y, m, day] = d.split('-');
  return `${m}/${day}/${y} ${t}`;
}

export function nowStamp() {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}T${p(n.getHours())}:${p(n.getMinutes())}`;
}

export function fmtSize(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`;
}

// ── deterministic generator ────────────────────────────────────────────
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];

function addMinutes(stamp: string, mins: number) {
  const [d, t] = stamp.split('T');
  const [h, m] = t.split(':').map(Number);
  const total = h * 60 + m + mins;
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d}T${p(Math.floor(total / 60) % 24)}:${p(total % 60)}`;
}

export function buildSteps(dest: Dest[], status: Status, start: string, r: () => number, failAt?: number, runAt?: number) {
  const defs = stepDefs(dest);
  let message: string | undefined;
  const fail = failAt ?? 1 + Math.floor(r() * 4);
  const run = runAt ?? 1 + Math.floor(r() * 4);
  const steps: Step[] = defs.map((def, i) => {
    const at = addMinutes(start, i * 2);
    if (status === 'ok' || status === 'warning') {
      const detail = status === 'warning' && def.key === 'dataflow' ? pick(r, WARNINGS) : undefined;
      if (detail) message = detail;
      return { ...def, state: 'done', at, detail };
    }
    if (status === 'error') {
      if (i < fail) return { ...def, state: 'done', at };
      if (i === fail) {
        message = pick(r, ERRORS[def.key] ?? ERRORS.validation);
        return { ...def, state: 'failed', at, detail: message };
      }
      return { ...def, state: 'waiting' };
    }
    if (i < run) return { ...def, state: 'done', at };
    if (i === run) return { ...def, state: 'running' };
    return { ...def, state: 'waiting' };
  });
  return { steps, message };
}

/** A client's files for a business date. `live` = most recent date (files may still be processing). */
export function buildDay(clientId: string, date: string, live: boolean): FileRecord[] {
  const out: FileRecord[] = [];
  const arrival = addDays(date, 1);
  const d8 = date.replaceAll('-', '');
  for (const prop of PROPERTIES) {
    for (const intId of prop.integrations) {
      const integ = integrationById(intId);
      const r = rng(hash(`${clientId}|${date}|${prop.id}|${intId}`));
      if (r() < (live ? 0.1 : 0.04)) continue; // missing file
      const count = Math.max(1, integ.templates.length - (r() < 0.3 ? 1 : 0));
      for (let k = 0; k < count; k++) {
        const x = r();
        let status: Status = x < 0.07 ? 'error' : x < 0.14 ? 'warning' : 'ok';
        if (live && status === 'ok' && r() < 0.12) status = 'processing';
        const hh = 2 + Math.floor(r() * 5);
        const mm = Math.floor(r() * 60);
        const uploadedAt = `${arrival}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        const channel: Channel = r() < 0.7 ? 'SFTP' : r() < 0.7 ? 'API' : 'Manual';
        const { steps, message } = buildSteps(integ.dest, status, uploadedAt, r);
        out.push({
          id: `${clientId}-${date}-${prop.id}-${intId}-${k}`,
          date,
          propertyId: prop.id,
          integrationId: intId,
          name: integ.templates[k].replace('{c}', prop.code).replace('{d}', d8),
          sizeKb: 8 + r() * 2400,
          rows: 40 + Math.floor(r() * 9000),
          uploadedAt,
          uploadedBy: channel === 'SFTP' ? 'sftp.auto' : channel === 'API' ? `api.${intId}` : pick(r, ['m.lopez', 'j.ramirez', 'accounting']),
          channel,
          status,
          steps,
          message,
          version: r() < 0.1 ? 2 : 1,
        });
      }
    }
  }
  if (live) {
    // The latest arrivals are still going through the dataflows.
    const latest = out.filter((f) => f.status === 'ok').sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 4);
    latest.forEach((f, i) => {
      const r = rng(hash(f.id));
      f.status = 'processing';
      f.message = undefined;
      f.steps = buildSteps(integrationById(f.integrationId).dest, 'processing', f.uploadedAt, r, undefined, 1 + (i % 4)).steps;
    });
  }
  return out;
}

export function seedActivity(files: FileRecord[]): Activity[] {
  const acts: Activity[] = [];
  for (const f of files) {
    acts.push({ id: `a-${f.id}`, at: f.uploadedAt, user: f.uploadedBy, action: f.version > 1 ? 'reupload' : 'upload', fileName: f.name, propertyId: f.propertyId, integrationId: f.integrationId });
    if (f.status === 'error') {
      const failed = f.steps.find((s) => s.state === 'failed');
      acts.push({ id: `e-${f.id}`, at: failed?.at ?? f.uploadedAt, user: 'sistema', action: 'error', fileName: f.name, propertyId: f.propertyId, integrationId: f.integrationId, note: f.message });
    }
  }
  return acts.sort((a, b) => b.at.localeCompare(a.at));
}

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardPlus,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Siren,
  Sparkles,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { api } from '../services/api';

export default function EmergencyNew() {
  const [, setLocation] = useLocation();

  const [form, setForm] = useState({
    patientName: '',
    hospital: "St. Mary's Medical Centre",
    hospitalLocation: 'Bandra Kurla Complex, Mumbai',
    resourceType: 'blood' as 'blood' | 'medicine',
    bloodGroup: 'O+',
    quantity: '2',
    urgency: 'critical' as 'critical' | 'urgent' | 'standard',
    medicine: '',
    contactDoctor: 'Dr. Anita Roy (Trauma Lead)',
    contactPhone: '+91-22-6800-9999',
    clinicalNotes: 'Severe hemorrhage following road accident. Requires urgent PRBC infusion.',
  });

  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const createMutation = useMutation({
    mutationFn: (data: typeof form) =>
      api.createEmergencyRequest({
        ...data,
        quantity: Number(data.quantity) || 1,
        medicine: data.resourceType === 'medicine' ? data.medicine : null,
      }),
    onSuccess: (created) => {
      setLocation(`/emergency/${created.id}`);
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div className="flex items-center gap-3">
        <Link href="/" data-testid="link-back-dashboard" className="icon-button">
          <ArrowLeft size={17} />
        </Link>
        <div>
          <p className="label-caps text-primary font-bold">Emergency Operations / New Lane</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Open an Emergency Lane</h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        <form onSubmit={submit} className="surface-card p-5 sm:p-7 space-y-6">
          <div className="flex items-start gap-3 border-b border-border pb-5">
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-3 text-primary">
              <ClipboardPlus size={22} />
            </div>
            <div>
              <h2 className="font-extrabold text-foreground text-lg">Clinical Emergency Parameters</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The agent will perceive constraints, calculate compatibility matrices, and autonomously dispatch resources.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Patient / Trauma Identifier"
                value={form.patientName}
                onChange={(v) => set('patientName', v)}
                placeholder="e.g. Aarav Mehta (Trauma ICU)"
                testId="input-patient-name"
                icon={User}
                required
              />
              <Field
                label="Receiving Hospital"
                value={form.hospital}
                onChange={(v) => set('hospital', v)}
                placeholder="e.g. Kokilaben Hospital"
                testId="input-hospital"
                required
              />
            </div>

            <Field
              label="Hospital Location & Landmark"
              value={form.hospitalLocation}
              onChange={(v) => set('hospitalLocation', v)}
              placeholder="e.g. Bandra Kurla Complex, Mumbai"
              testId="input-hospital-location"
              icon={MapPin}
              required
            />

            <div>
              <label className="field-label">Resource Lane</label>
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice
                  active={form.resourceType === 'blood'}
                  onClick={() => set('resourceType', 'blood')}
                  icon={Siren}
                  title="Blood / Blood Components"
                  detail="PRBC, Whole Blood, Platelets with cold-chain lock"
                  testId="choice-resource-blood"
                />
                <Choice
                  active={form.resourceType === 'medicine'}
                  onClick={() => set('resourceType', 'medicine')}
                  icon={Package}
                  title="Critical Medicine / Antidote"
                  detail="Norepinephrine, Factor VII, Antivenom"
                  testId="choice-resource-medicine"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Target Blood Group</label>
                <select
                  data-testid="select-blood-group"
                  className="field-input"
                  value={form.bloodGroup}
                  onChange={(e) => set('bloodGroup', e.target.value)}
                >
                  <option value="O+">O+ (Common Donor)</option>
                  <option value="O-">O- (Universal Red-Cell Donor)</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+ (Universal Recipient)</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
              <Field
                label="Units / Doses Required"
                value={form.quantity}
                onChange={(v) => set('quantity', v)}
                type="number"
                testId="input-quantity"
                required
              />
            </div>

            {form.resourceType === 'medicine' && (
              <Field
                label="Critical Medication Formulation"
                value={form.medicine}
                onChange={(v) => set('medicine', v)}
                placeholder="e.g. Norepinephrine 4mg / Tranexamic acid 500mg"
                testId="input-medicine"
              />
            )}

            <div>
              <label className="field-label">Clinical Urgency SLA</label>
              <div className="grid grid-cols-3 gap-2">
                {(['critical', 'urgent', 'standard'] as const).map((urgency) => (
                  <button
                    type="button"
                    key={urgency}
                    data-testid={`button-urgency-${urgency}`}
                    onClick={() => set('urgency', urgency)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      form.urgency === urgency
                        ? 'border-primary bg-red-50/70 dark:bg-red-950/40 text-primary ring-1 ring-primary'
                        : 'border-border bg-background hover:border-primary/40'
                    }`}
                  >
                    <span className="block text-xs font-extrabold capitalize">{urgency}</span>
                    <span className="mt-1 block text-[10px] text-muted-foreground font-mono">
                      {urgency === 'critical' ? '< 15-20 min' : urgency === 'urgent' ? '< 45 min' : '< 120 min'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Duty Physician / Contact"
                value={form.contactDoctor}
                onChange={(v) => set('contactDoctor', v)}
                placeholder="Dr. Name"
                testId="input-doctor"
              />
              <Field
                label="Emergency Phone"
                value={form.contactPhone}
                onChange={(v) => set('contactPhone', v)}
                placeholder="+91-XXXXX-XXXXX"
                icon={Phone}
                testId="input-phone"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="text-xs text-muted-foreground">
              Autonomous execution starts immediately upon submission.
            </p>
            <button
              type="submit"
              data-testid="button-submit-emergency"
              disabled={createMutation.isPending}
              className="btn btn-primary flex items-center gap-2"
            >
              {createMutation.isPending ? (
                <>
                  <Sparkles size={16} className="animate-spin" /> Synthesizing Agent Plan…
                </>
              ) : (
                <>
                  Launch Autonomous Coordination <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          {createMutation.isError && (
            <p className="mt-3 text-sm font-semibold text-destructive">
              Could not open emergency lane: {(createMutation.error as Error).message}
            </p>
          )}
        </form>

        {/* Sidebar Info */}
        <aside className="space-y-4">
          <div className="surface-card bg-secondary p-5 text-secondary-foreground">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-teal-100">
              <span className="live-pip live-pip-light" /> Agent Execution Guarantee
            </div>
            <h3 className="mt-4 text-xl font-extrabold leading-tight">Acts, not just recommends.</h3>
            <p className="mt-3 text-sm leading-6 text-teal-50/80">
              LifeBridge autonomously coordinates hospital requests, locks blood bank stock, and triggers ambulance pickup.
            </p>
            <div className="mt-5 space-y-3 border-t border-teal-100/20 pt-4 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-200" />
                <span>Deterministic perception &amp; compatibility check</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-200" />
                <span>Multi-constraint reasoning &amp; OSRM live routing</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-200" />
                <span>Cold-chain verification (2°C - 6°C)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-200" />
                <span>Autonomous fallback if courier is rejected</span>
              </div>
            </div>
          </div>

          <div className="surface-card p-4 text-xs text-muted-foreground flex items-start gap-2.5">
            <ShieldCheck size={16} className="text-primary shrink-0 mt-0.5" />
            <span>
              <strong>Medical Safety Rule:</strong> LifeBridge coordinates logistics and availability. It does not make clinical diagnoses or treatment decisions.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  testId,
  icon: Icon,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  testId: string;
  icon?: typeof MapPin;
  required?: boolean;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <div className="relative">
        {Icon && <Icon size={15} className="field-icon" />}
        <input
          data-testid={testId}
          required={required}
          value={value}
          type={type}
          min={type === 'number' ? 1 : undefined}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`field-input ${Icon ? 'pl-9' : ''}`}
        />
      </div>
    </div>
  );
}

function Choice({
  active,
  onClick,
  icon: Icon,
  title,
  detail,
  testId,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Siren;
  title: string;
  detail: string;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
        active
          ? 'border-secondary bg-accent/40 ring-1 ring-secondary text-foreground'
          : 'border-border hover:border-secondary/50 text-muted-foreground'
      }`}
    >
      <span className={`rounded-lg p-2.5 ${active ? 'bg-secondary text-white' : 'bg-muted text-muted-foreground'}`}>
        <Icon size={18} />
      </span>
      <div>
        <span className="block text-sm font-bold text-foreground">{title}</span>
        <span className="mt-0.5 block text-[11px] text-muted-foreground leading-4">{detail}</span>
      </div>
    </button>
  );
}

import {
  Cpu,
  Globe,
  Radio,
  Save,
  Server,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { SectionTitle } from '../components/shared';

export default function Settings() {
  const [llmProvider, setLlmProvider] = useState<string>('mock');
  const [modelName, setModelName] = useState<string>('meta-llama/Llama-3.3-70B-Instruct');
  const [vllmEndpoint, setVllmEndpoint] = useState<string>('http://localhost:8000/v1');
  const [osrmUrl, setOsrmUrl] = useState<string>('https://router.project-osrm.org');
  const [activeRole, setActiveRole] = useState<string>('dispatcher');
  const [saved, setSaved] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-7 max-w-4xl">
      <div>
        <p className="label-caps text-primary font-bold">System Configuration &amp; Access</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Settings &amp; Operator Profiles</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage AI inference providers, geospatial routing servers, and operator role simulation.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* User / Operator Role Simulator */}
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck size={18} className="text-secondary" />
            <h2 className="font-extrabold text-foreground text-base">Operator Role Profile (RBAC)</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: 'dispatcher', label: 'Trauma Dispatcher', org: "St. Mary's Central Command" },
              { id: 'blood_bank', label: 'Blood Bank Lead', org: 'Apollo Blood Center' },
              { id: 'courier_driver', label: 'Ambulance Driver', org: 'Rapid Response Fleet' },
            ].map((role) => (
              <button
                type="button"
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  activeRole === role.id
                    ? 'border-secondary bg-accent/40 text-foreground font-bold ring-1 ring-secondary'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                <p className="text-xs font-bold text-foreground">{role.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{role.org}</p>
              </button>
            ))}
          </div>
        </div>

        {/* AI Inference & Model Provider */}
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Cpu size={18} className="text-primary" />
            <h2 className="font-extrabold text-foreground text-base">AI Inference Server (Llama 3.3 / vLLM)</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="field-label">LLM Provider Mode</label>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: 'mock', title: 'Deterministic Heuristic', desc: 'Fast offline mode (default)' },
                  { id: 'vllm', title: 'Self-Hosted vLLM', desc: 'Llama 3.3 70B OpenAI-compatible' },
                  { id: 'openai', title: 'OpenAI API Protocol', desc: 'Compatible cloud endpoint' },
                ].map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => setLlmProvider(p.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      llmProvider === p.id
                        ? 'border-primary bg-red-50 dark:bg-red-950/40 text-primary font-bold ring-1 ring-primary'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    <p className="text-xs font-bold text-foreground">{p.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Model Identifier</label>
                <input
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="field-input"
                />
              </div>
              <div>
                <label className="field-label">vLLM Base URL</label>
                <input
                  value={vllmEndpoint}
                  onChange={(e) => setVllmEndpoint(e.target.value)}
                  className="field-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Geospatial & Routing Configuration */}
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-secondary" />
            <h2 className="font-extrabold text-foreground text-base">Geospatial Routing (OSRM &amp; Nominatim)</h2>
          </div>

          <div>
            <label className="field-label">OSRM Server Endpoint</label>
            <input
              value={osrmUrl}
              onChange={(e) => setOsrmUrl(e.target.value)}
              className="field-input"
            />
            <p className="text-[11px] text-muted-foreground mt-1.5">
              LifeBridge uses OSRM for live driving durations, with automatic Haversine fallback if the endpoint is unreachable.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button type="submit" className="btn btn-primary flex items-center gap-2">
            <Save size={16} /> Save Configuration
          </button>
          {saved && (
            <span className="text-xs font-bold text-secondary flex items-center gap-1">
              <ShieldCheck size={14} /> Settings updated successfully!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

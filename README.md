# LifeBridge AI

> **Autonomous Emergency Blood & Critical-Medicine Coordination Agent**

LifeBridge AI is an autonomous emergency healthcare logistics platform designed to coordinate urgent blood and critical-medicine requests across hospitals, regional blood banks, on-call donor networks, and cold-chain ambulances without requiring human operators to manually chase every step.

---

## 1. Problem

During medical emergencies such as major trauma, obstetric hemorrhages, or critical ICU shortages, securing compatible blood components and emergency medication is fraught with friction:
- Coordinators must manually phone multiple blood banks to verify inventory and shelf-life.
- Couriers and ambulances are dispatched without real-time cold-chain telemetry or live traffic awareness.
- When an allocated courier breaks down or a donor is unreachable, coordination stalls, risking patient mortality.

## 2. Solution

LifeBridge AI acts as an autonomous coordination agent that:
- **Perceives** clinical emergency signals, normalizing blood compatibility matrices and urgency windows.
- **Reasons** across multiple constraints (distance, cold-chain temperature limits, on-call reliability, traffic bottlenecks).
- **Plans** multi-leg routing from origin blood bank/donor to the destination hospital trauma bay.
- **Acts** deterministically by executing stock reservations, SMS/WhatsApp alerts, and courier digital dispatches.
- **Verifies** biological cold-chain compliance (2°C - 6°C) and driver acknowledgement.
- **Recovers** autonomously through bounded fallback strategies (switching to secondary blood banks or donors) without restarting workflows.
- **Escalates** to human dispatchers when automated recovery is exhausted.

**Core Differentiator:** *"Acts, not just recommends."*

---

## 3. Agent Pipeline Architecture

```mermaid
flowchart TD
    A[Hospital Emergency Request] --> B[Perception Agent\nDeterministic Normalization]
    B --> C[Reasoning Agent\nLLM Multi-Constraint Analysis]
    C --> D[Planning Agent\nLLM Route & Plan Synthesis]
    D --> E[Action Agent\nDeterministic API Execution]
    E --> F[Verification Agent\nCold-Chain & Telemetry Check]
    F -->|Verification Succeeded| G[Confirmed & Dispatched]
    F -->|Verification Deficit| H{Recovery Retries < 3?}
    H -->|Yes| I[Recovery Agent\nAutonomous Fallback]
    I --> E
    H -->|No| J[Human Dispatcher Escalation]
```

### Architectural Engineering Principles:
- **Deterministic Edge Execution:** Only **Reasoning** and **Planning** execute LLM calls. Perception, Action, Verification, and Recovery remain deterministic to maintain sub-2-second per-step execution targets and eliminate transactional hallucinations.
- **Designed Latency Target:** &lt; 2.0s per step (designed engineering benchmark).
- **Bounded Fallback:** Maximum 3 autonomous recovery cycles before human escalation.

---

## 4. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, TailwindCSS v4, Wouter, TanStack React Query, Radix UI, Lucide Icons.
- **Backend:** Node.js, Express 5, TypeScript, LangGraph agent architecture, Zod validation, Pino logger.
- **Database & State:** PostgreSQL, Drizzle ORM, Redis for transient checkpointing.
- **AI & LLM:** Llama 3.3 70B via vLLM / OpenAI-compatible endpoint with fast heuristic fallback engine.
- **Geospatial & Routing:** OSRM (Open Source Routing Machine) + Nominatim geocoding.
- **Telecom & Messaging:** SMS & WhatsApp dispatcher abstractions.
- **Infrastructure:** Docker, Docker Compose, Nginx, GitHub Actions CI.

---

## 5. Repository Structure

```
lifebridge-ai/
├── frontend/                     # React + Vite + TailwindCSS frontend
│   ├── src/
│   │   ├── components/           # AppShell, AgentTimeline, shared UI
│   │   ├── pages/                # 9 core operational screens
│   │   ├── services/             # REST API client
│   │   ├── lib/                  # Utilities
│   │   ├── App.tsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── backend/                      # Express + LangGraph agent backend
│   ├── src/
│   │   ├── agents/               # Perception, Reasoning, Planning, Action, Verification, Recovery
│   │   ├── graph/                # LangGraph coordinator & state machine
│   │   ├── memory/               # Persistent memory & reliability store
│   │   ├── integrations/         # LLM, OSRM routing, Telecom SMS/WhatsApp
│   │   ├── routes/               # REST API routes
│   │   ├── middleware/           # Auth, rate-limiting, error handling
│   │   ├── config/               # Centralized environment config
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/                    # Backend unit & integration tests
│   └── package.json
├── database/                     # PostgreSQL Drizzle schema, migrations & seeds
│   ├── schema/
│   ├── migrations/
│   └── seeds/
├── ai/                           # LLM prompts, model configs & evaluation suite
│   ├── prompts/
│   ├── models/
│   └── evaluation/
├── infrastructure/               # Dockerfiles, Nginx & Compose configurations
│   ├── docker/
│   ├── nginx/
│   └── docker-compose.yml
├── tests/                        # Monorepo unit, integration & E2E tests
├── docs/                         # Architecture, API & deployment guides
├── .github/                      # CI workflows & issue templates
├── .env                          # Your local environment variables (git-ignored)
├── Makefile                      # Make build and test commands
├── docker-compose.yml            # Root docker compose
└── README.md
```

---

## 6. Frontend Screens

1. **Dashboard (`/`)**: Real-time command center metrics, active emergencies queue, agent pulse indicator.
2. **Active Coordination (`/coordination`)**: Concurrent agent execution matrix and 6-stage pipeline stepper.
3. **Emergency Intake (`/emergency/new`)**: Clinical request intake with live constraint validation and agent preview.
4. **Emergency Detail (`/emergency/:id`)**: Case telemetry, matched resources, OSRM route recalculator, live audit events.
5. **Blood Inventory (`/inventory`)**: Verified blood components, storage temperature monitoring, stock reservations.
6. **Donor Network (`/donors`)**: KYC-verified voluntary donors with on-call availability.
7. **Logistics & Fleet (`/logistics`)**: Cold-chain ambulances, medical vans, and drone flight telemetry.
8. **Recovery Manager (`/recovery`)**: Disruption simulation, multi-tiered fallback logs, dispatcher override.
9. **Settings & Profiles (`/settings`)**: Inference provider toggle (vLLM / Mock), OSRM endpoints, role switcher.

---

## 7. Running Locally

### Prerequisites
- Node.js 20+
- npm or pnpm

### Quick Start (Development Mode)

```bash
# 1. Setup Backend
cd backend
cp ../.env .env        # or fill in your own values
npm install
npm run dev

# 2. In a separate terminal, setup Frontend
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The backend runs on `http://localhost:5000`.

---

## 8. Docker Deployment

### Prerequisites
- Docker Engine 24.0+
- Docker Compose v2.20+
- (Optional) NVIDIA Container Toolkit for self-hosted GPU inference

```bash
# Clone the repository
git clone https://github.com/your-org/lifebridge-ai.git
cd lifebridge-ai

# Fill in your environment variables
# (edit .env with real values — see Environment Variables section below)

# Build and start all services (Backend, Frontend, Postgres, Redis)
docker compose up -d --build
```

Access the Command Center at `http://localhost:5173` (or `http://localhost:80` via Nginx).  
The backend API is accessible at `http://localhost:5000/api`.

---

## 9. Environment Variables

Create a `.env` file in the project root (already git-ignored). Below is the full reference:

| Variable | Purpose | Required? | Example |
|---|---|---|---|
| `NODE_ENV` | Runtime environment | Required | `development` |
| `PORT` | Backend listening port | Required | `5000` |
| `FRONTEND_URL` | Allowed CORS origin | Required | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection URI | Required | `postgresql://user:pass@host:5432/db` |
| `REDIS_URL` | Redis connection URI | Optional | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for JWT auth (generate with `openssl rand -hex 64`) | Required | *(random 64-char hex)* |
| `JWT_EXPIRES_IN` | Token TTL | Optional | `24h` |
| `LLM_PROVIDER` | Inference provider mode | Required | `mock` or `vllm` |
| `LLM_MODEL` | Model identifier | Required | `meta-llama/Llama-3.3-70B-Instruct` |
| `LLM_BASE_URL` | Endpoint for vLLM/OpenAI server | If using vLLM | `http://localhost:8000/v1` |
| `LLM_API_KEY` | API key for LLM provider | If not mock | *(your key)* |
| `OSRM_URL` | OpenStreetMap routing endpoint | Required | `https://router.project-osrm.org` |
| `NOMINATIM_URL` | Geocoding endpoint | Required | `https://nominatim.openstreetmap.org` |
| `USE_MOCK_ROUTING` | Fallback routing calculation | Optional | `true` |
| `SMS_PROVIDER` | SMS backend (`mock`/`twilio`/`msg91`) | Required | `mock` |
| `SMS_API_KEY` | SMS provider API key | If not mock | *(your key)* |
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp Business API token | Optional | *(your token)* |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp sender phone number ID | Optional | *(your ID)* |
| `MAX_RECOVERY_RETRIES` | Max autonomous fallback cycles | Optional | `3` |
| `AGENT_STEP_TIMEOUT_MS` | Per-step execution timeout | Optional | `2000` |
| `ENABLE_TIME_DECAY_SCORING` | Time-decay resource scoring | Optional | `true` |

---

## 10. REST API Reference

All requests accept and return JSON under `/api`.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new healthcare operator |
| `POST` | `/api/auth/login` | Authenticate and obtain session token |
| `POST` | `/api/auth/logout` | Revoke active session |
| `GET` | `/api/auth/me` | Inspect current session profile |

### Emergency Requests
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/emergency-requests` | List active emergencies ordered by urgency |
| `POST` | `/api/emergency-requests` | Create emergency request & initiate autonomous agent workflow |
| `GET` | `/api/emergency-requests/:id` | Get case details and match telemetry |
| `PATCH` | `/api/emergency-requests/:id` | Update case parameters |
| `DELETE` | `/api/emergency-requests/:id` | Archive case |
| `POST` | `/api/emergency-requests/:id/recover` | Trigger recovery on an active case |

### Agent Execution & Audit
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/agent/run` | Execute agent workflow directly |
| `GET` | `/api/agent/runs/:id/status` | Get state snapshot |
| `GET` | `/api/agent/runs/:id/events` | Get audit trail of agent decisions |
| `POST` | `/api/agent/runs/:id/retry` | Retry an agent run |

### Resources & Fleet
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/blood-inventory` | List verified units and storage temperatures |
| `GET` | `/api/blood-banks` | List facilities |
| `GET` | `/api/donors` | List verified on-call donors |
| `GET` | `/api/couriers` | List available ambulance and courier units |

### Coordination & Recovery
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/coordination/match` | Evaluate candidates |
| `POST` | `/api/coordination/plan` | Synthesize plan |
| `POST` | `/api/coordination/verify` | Verify execution |
| `POST` | `/api/recovery/:runId/retry` | Trigger fallback |
| `POST` | `/api/recovery/:runId/escalate` | Escalate to human coordinator |
| `POST` | `/api/routes/calculate` | Calculate OSRM route & duration |
| `GET` | `/api/dashboard/stats` | Command-center aggregate metrics |
| `GET` | `/health` | Service health check |

---

## 11. Running Tests

```bash
# Run backend & agent unit tests
cd backend && npm test

# Run benchmark evaluation suite
npx tsx ai/evaluation/agent-evaluator.ts
```

---

## 12. Contributing

Thank you for contributing to LifeBridge AI!

### Branch Naming Conventions
- `feature/<feature-name>`: New capabilities or agent stages
- `fix/<bug-description>`: Bug fixes
- `refactor/<module-name>`: Code restructuring
- `docs/<doc-name>`: Documentation updates
- `test/<test-suite>`: Additional unit or integration tests

### Commit Conventions
We use the Conventional Commits specification:
- `feat:` A new feature
- `fix:` A bug fix
- `refactor:` A code change that neither fixes a bug nor adds a feature
- `docs:` Documentation only changes
- `test:` Adding missing tests or correcting existing tests
- `chore:` Changes to the build process or auxiliary tools

### Pull Request Checklist
1. All unit and integration tests pass (`npm test`).
2. Code follows TypeScript strict typing with no implicit `any`.
3. No secrets or API credentials are committed.
4. README and documentation updated if API endpoints were altered.

---

## 13. Security

### Reporting a Vulnerability
If you discover a security vulnerability within LifeBridge AI, please **do not** file a public issue. Send a detailed report to `security@lifebridge.org`.

### Security Best Practices
- Never commit credentials, passwords, or API keys to version control.
- Always use the `.env` file with your own secret values (it is git-ignored).
- All HTTP communications should be enforced over TLS in production deployments.

---

## 14. Medical Safety Notice
LifeBridge AI is a coordination and logistics automation platform. It is **not** a diagnostic medical engine and does not make clinical treatment decisions. Medical personnel retain full authority over patient care.

---

## 15. License
Licensed under the [MIT License](LICENSE).

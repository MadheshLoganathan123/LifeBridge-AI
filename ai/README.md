# LifeBridge AI — AI & Inference Architecture

LifeBridge AI follows a hybrid agent architecture:

```
[Emergency Signal]
       ↓
Perception Agent    (100% Deterministic — latency: ~5-15ms)
       ↓
Reasoning Agent     (LLM-powered via Llama 3.3 70B / vLLM — latency: ~400-800ms)
       ↓
Planning Agent      (LLM-powered logistics synthesis — latency: ~300-600ms)
       ↓
Action Agent        (100% Deterministic API execution — latency: ~50-100ms)
       ↓
Verification Agent  (100% Deterministic telemetry & cold-chain checks — latency: ~20-50ms)
       ↓
Recovery Agent      (Deterministic fallback & escalation — latency: ~20-50ms)
```

## Why Deterministic Execution?
Only **Reasoning** and **Planning** call the LLM. Perception, Action, Verification, and Recovery remain deterministic to:
1. Guarantee designed per-step execution targets (<2 seconds).
2. Avoid unpredictable LLM hallucinations when calling transactional APIs.
3. Control operational API and inference costs.

## Running vLLM Inference Server

To host Llama 3.3 70B locally:
```bash
python3 -m vllm.entrypoints.openai.api_server \
  --model meta-llama/Llama-3.3-70B-Instruct \
  --port 8000 \
  --max-model-len 4096 \
  --gpu-memory-utilization 0.95
```

Set in your `.env`:
```env
LLM_PROVIDER=vllm
LLM_BASE_URL=http://localhost:8000/v1
LLM_MODEL=meta-llama/Llama-3.3-70B-Instruct
```

When `LLM_PROVIDER=mock`, LifeBridge AI uses its built-in heuristic inference engine, enabling full offline development without requiring high-end GPUs.

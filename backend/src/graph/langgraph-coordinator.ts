import { EmergencyCoordinationState, EmergencyRequest } from '../types';
import { PerceptionAgent } from '../agents/perception/perception-agent';
import { ReasoningAgent } from '../agents/reasoning/reasoning-agent';
import { PlanningAgent } from '../agents/planning/planning-agent';
import { ActionAgent } from '../agents/action/action-agent';
import { VerificationAgent } from '../agents/verification/verification-agent';
import { RecoveryAgent } from '../agents/recovery/recovery-agent';
import { MemoryStore } from '../memory/memory-store';
import { createInitialEmergencyState } from './state';

export class LangGraphCoordinator {
  private static instance: LangGraphCoordinator;

  private constructor() {}

  public static getInstance(): LangGraphCoordinator {
    if (!LangGraphCoordinator.instance) {
      LangGraphCoordinator.instance = new LangGraphCoordinator();
    }
    return LangGraphCoordinator.instance;
  }

  /**
   * Runs the complete autonomous agent workflow:
   * PERCEIVE -> REASON -> PLAN -> ACT -> VERIFY
   * If verification fails: RECOVER -> ACT loop (bounded by maxRecoveryLimit) -> ESCALATE
   */
  public async runWorkflow(request: EmergencyRequest, runId?: string): Promise<EmergencyCoordinationState> {
    const memory = MemoryStore.getInstance();
    let state = createInitialEmergencyState(request, runId);

    try {
      // Step 1: PERCEPTION (Deterministic)
      state = await PerceptionAgent.execute(state);
      this.syncState(state, memory);

      // Step 2: REASONING (LLM / Multi-Constraint Analysis)
      state = await ReasoningAgent.execute(state);
      this.syncState(state, memory);

      if (state.escalationRequired) {
        return state;
      }

      // Step 3: PLANNING (LLM / Route & Execution Synthesis)
      state = await PlanningAgent.execute(state);
      this.syncState(state, memory);

      if (state.escalationRequired) {
        return state;
      }

      // Step 4 & 5: ACTION & VERIFICATION LOOP with bounded RECOVERY
      let workflowFinished = false;
      const maxLoops = (state.maxRecoveryLimit || 3) + 1;
      let loopCount = 0;

      while (!workflowFinished && loopCount < maxLoops) {
        loopCount++;

        // Step 4: ACTION (Deterministic API & Dispatch Execution)
        state = await ActionAgent.execute(state);
        this.syncState(state, memory);

        // Step 5: VERIFICATION (Deterministic Telemetry & Cold-Chain Check)
        state = await VerificationAgent.execute(state);
        this.syncState(state, memory);

        if (state.verificationResult?.verified) {
          // Success! Verification Passed
          workflowFinished = true;
          state.status = 'confirmed';
          break;
        }

        // Verification failed -> Trigger RECOVERY
        state = await RecoveryAgent.execute(state);
        this.syncState(state, memory);

        if (state.escalationRequired) {
          // Recovery exhausted or failed -> Escalated to human
          workflowFinished = true;
          break;
        }

        // If recovery succeeded in switching candidates, loop back to ACT
      }

      this.syncState(state, memory);
      return state;
    } catch (err) {
      console.error('[LangGraphCoordinator] Critical agent execution error:', err);
      state.escalationRequired = true;
      state.status = 'failed';
      state.error = (err as Error).message;
      this.syncState(state, memory);
      return state;
    }
  }

  /**
   * Manually trigger recovery on an existing emergency case
   */
  public async triggerManualRecovery(requestId: string, reason: string): Promise<EmergencyCoordinationState | null> {
    const memory = MemoryStore.getInstance();
    let state = memory.getState(requestId);

    if (!state) {
      const request = memory.getRequest(requestId);
      if (!request) return null;
      state = createInitialEmergencyState(request);
      state = await PerceptionAgent.execute(state);
      state = await ReasoningAgent.execute(state);
      state = await PlanningAgent.execute(state);
    }

    state.verificationResult = {
      verified: false,
      inventoryReserved: false,
      courierDispatched: false,
      coldChainCompliant: false,
      hospitalAcknowledged: false,
      reasons: [reason || 'Manual coordinator simulation trigger'],
      checkedAt: new Date().toISOString(),
      requiresRecovery: true,
    };

    state = await RecoveryAgent.execute(state);
    if (!state.escalationRequired) {
      state = await ActionAgent.execute(state);
      state = await VerificationAgent.execute(state);
    }

    this.syncState(state, memory);
    return state;
  }

  private syncState(state: EmergencyCoordinationState, memory: MemoryStore): void {
    memory.saveState(state);
    // Append new events to memory
    for (const evt of state.events) {
      memory.appendEvent(evt);
    }
  }
}

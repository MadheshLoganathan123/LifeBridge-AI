import { LangGraphCoordinator } from '../../backend/src/graph/langgraph-coordinator';
import { EmergencyRequest } from '../../backend/src/types';

interface EvaluationTestCase {
  id: string;
  name: string;
  request: EmergencyRequest;
  expectedOutcome: 'confirmed' | 'recovered' | 'escalated';
}

const testSuite: EvaluationTestCase[] = [
  {
    id: 'eval-01',
    name: 'Trauma ICU O+ standard match',
    request: {
      id: 'eval-01',
      patientName: 'Eval Patient 1',
      hospital: "St. Mary's Medical Centre",
      hospitalLocation: 'Bandra Kurla Complex, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'O+',
      quantity: 2,
      urgency: 'critical',
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: '',
      selectedResource: '',
      etaMinutes: 0,
      confidence: 0,
      recoveryCount: 0,
      maxRetries: 3,
    },
    expectedOutcome: 'confirmed',
  },
  {
    id: 'eval-02',
    name: 'Rare AB- blood requirement with fallback',
    request: {
      id: 'eval-02',
      patientName: 'Eval Patient 2',
      hospital: 'Kokilaben Hospital',
      hospitalLocation: 'Andheri West, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'AB-',
      quantity: 1,
      urgency: 'urgent',
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: '',
      selectedResource: '',
      etaMinutes: 0,
      confidence: 0,
      recoveryCount: 0,
      maxRetries: 3,
    },
    expectedOutcome: 'confirmed',
  },
];

export async function runEvaluation(): Promise<void> {
  console.log('--- Starting LifeBridge AI Agent Benchmark Evaluation ---');
  const coordinator = LangGraphCoordinator.getInstance();
  let passed = 0;

  for (const testCase of testSuite) {
    const start = Date.now();
    const result = await coordinator.runWorkflow(testCase.request);
    const latency = Date.now() - start;

    const isMatch = result.status === testCase.expectedOutcome;
    if (isMatch) passed++;

    console.log(`[${isMatch ? 'PASS' : 'FAIL'}] ${testCase.name} -> Result: ${result.status} (Target: ${testCase.expectedOutcome}) - ${latency}ms`);
  }

  console.log(`\nEvaluation complete: ${passed}/${testSuite.length} passed.`);
}

if (process.argv[1]?.includes('agent-evaluator')) {
  runEvaluation().catch(console.error);
}

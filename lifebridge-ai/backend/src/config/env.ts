import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',

  // Database & Cache
  databaseUrl: process.env.DATABASE_URL || 'postgresql://lifebridge:lifebridge_secret@localhost:5432/lifebridge_db',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // Auth & Security
  jwtSecret: process.env.JWT_SECRET || 'lifebridge-emergency-coordination-development-key-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '200', 10),
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),

  // LLM & Inference Engine
  llm: {
    provider: process.env.LLM_PROVIDER || 'mock', // 'vllm' | 'openai' | 'ollama' | 'mock'
    model: process.env.LLM_MODEL || 'meta-llama/Llama-3.3-70B-Instruct',
    baseUrl: process.env.LLM_BASE_URL || process.env.VLLM_BASE_URL || 'http://localhost:8000/v1',
    apiKey: process.env.LLM_API_KEY || 'mock-key',
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.1'),
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '1024', 10),
    timeoutMs: parseInt(process.env.LLM_TIMEOUT_MS || '5000', 10),
  },

  // Routing & Geolocation
  routing: {
    osrmUrl: process.env.OSRM_URL || 'https://router.project-osrm.org',
    nominatimUrl: process.env.NOMINATIM_URL || 'https://nominatim.openstreetmap.org',
    useMockRouting: process.env.USE_MOCK_ROUTING !== 'false', // Default to true in dev for resilience
  },

  // Messaging & Telecom
  messaging: {
    smsProvider: process.env.SMS_PROVIDER || 'mock', // 'twilio' | 'msg91' | 'mock'
    smsApiKey: process.env.SMS_API_KEY || '',
    smsSenderId: process.env.SMS_SENDER_ID || 'LIFEBRG',
    whatsAppApiUrl: process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0',
    whatsAppAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    whatsAppPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  },

  // Agent Pipeline Policies
  agent: {
    maxRecoveryRetries: parseInt(process.env.MAX_RECOVERY_RETRIES || '3', 10),
    stepTimeoutMs: parseInt(process.env.AGENT_STEP_TIMEOUT_MS || '2000', 10),
    enableTimeDecayScoring: process.env.ENABLE_TIME_DECAY_SCORING === 'true',
  },
};

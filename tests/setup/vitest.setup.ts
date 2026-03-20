import { beforeAll, afterAll, afterEach } from 'vitest'
import { server } from './msw-handlers'

// Stub env vars so modules that read them at import time don't throw
process.env.NEXT_PUBLIC_SUPABASE_URL      = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY     = 'test-service-role-key'
process.env.STRIPE_SECRET_KEY             = 'sk_test_placeholder'
process.env.STRIPE_WEBHOOK_SECRET         = 'whsec_test_placeholder'
process.env.USDA_FDC_API_KEY              = 'test-usda-key'
process.env.NEXT_PUBLIC_APP_URL           = 'http://localhost:3000'

beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

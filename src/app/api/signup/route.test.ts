import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUserCreate = vi.fn()
const mockCheckInCreate = vi.fn()
const mockUserFindUnique = vi.fn()

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique,
      create: mockUserCreate,
    },
    checkIn: {
      create: mockCheckInCreate,
    },
  },
}))

const mockSendEmail = vi.fn().mockResolvedValue(undefined)

vi.mock('@/lib/email/mailer', () => ({
  sendEmail: mockSendEmail,
}))

vi.mock('@/lib/email/templates/welcome', () => ({
  welcomeEmail: (name: string) => `<p>Welcome ${name}</p>`,
}))

vi.mock('@/lib/email/templates/checkin', () => ({
  checkInEmail: (name: string, url: string) => `<a href="${url}">Check in ${name}</a>`,
}))

async function makeRequest(body: Record<string, unknown>) {
  const { POST } = await import('./route')
  const request = new Request('http://localhost/api/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return POST(request)
}

describe('POST /api/signup', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    process.env.APP_URL = 'http://localhost:3000'

    mockUserFindUnique.mockResolvedValue(null)
    mockUserCreate.mockResolvedValue({ id: 'user-1', name: 'Alex', email: 'alex@example.com' })
    mockCheckInCreate.mockResolvedValue({ id: 'checkin-1', token: 'tok-abc' })
  })

  it('creates a User and CheckIn record with valid name and email', async () => {
    const res = await makeRequest({ name: 'Alex', email: 'alex@example.com' })
    expect(res.status).toBe(200)
    expect(mockUserCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ email: 'alex@example.com' }) })
    )
    expect(mockCheckInCreate).toHaveBeenCalledOnce()
  })

  it('sends a welcome email with valid data', async () => {
    await makeRequest({ name: 'Alex', email: 'alex@example.com' })
    expect(mockSendEmail).toHaveBeenCalledWith(
      'alex@example.com',
      expect.any(String),
      expect.stringContaining('Alex')
    )
  })

  it('sends a check-in email with valid data', async () => {
    await makeRequest({ name: 'Alex', email: 'alex@example.com' })
    expect(mockSendEmail).toHaveBeenCalledTimes(2)
    const checkInCall = mockSendEmail.mock.calls.find((call) =>
      (call[2] as string).includes('tok-abc')
    )
    expect(checkInCall).toBeDefined()
  })

  it('returns 400 when name is missing', async () => {
    const res = await makeRequest({ email: 'alex@example.com' })
    expect(res.status).toBe(400)
  })

  it('returns 400 when email is missing', async () => {
    const res = await makeRequest({ name: 'Alex' })
    expect(res.status).toBe(400)
  })

  it('returns 400 when email is already registered', async () => {
    mockUserFindUnique.mockResolvedValue({ id: 'existing-user' })
    const res = await makeRequest({ name: 'Alex', email: 'alex@example.com' })
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBeDefined()
  })
})

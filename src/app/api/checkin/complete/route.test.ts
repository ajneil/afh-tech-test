import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockCheckInFindUnique = vi.fn()
const mockCheckInUpdate = vi.fn()

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    checkIn: {
      findUnique: mockCheckInFindUnique,
      update: mockCheckInUpdate,
    },
  },
}))

async function makeRequest(body: Record<string, unknown>) {
  const { POST } = await import('./route')
  const request = new Request('http://localhost/api/checkin/complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return POST(request)
}

describe('POST /api/checkin/complete', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mockCheckInUpdate.mockResolvedValue({})
  })

  it('saves all fields and sets completedAt with valid token and responses', async () => {
    mockCheckInFindUnique.mockResolvedValue({ id: 'ci-1', completedAt: null })
    const res = await makeRequest({
      token: 'tok-abc',
      reflection: 'Calm',
      gratitude: 'Sunshine',
      intention: 'Go for a walk',
    })
    expect(res.status).toBe(200)
    expect(mockCheckInUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          reflection: 'Calm',
          gratitude: 'Sunshine',
          intention: 'Go for a walk',
          completedAt: expect.any(Date),
        }),
      })
    )
    const body = await res.json()
    expect(body.success).toBe(true)
  })

  it('returns 400 when token is missing', async () => {
    const res = await makeRequest({ reflection: 'x', gratitude: 'y', intention: 'z' })
    expect(res.status).toBe(400)
  })

  it('returns 404 when token is unknown', async () => {
    mockCheckInFindUnique.mockResolvedValue(null)
    const res = await makeRequest({ token: 'bad-token', reflection: 'x', gratitude: 'y', intention: 'z' })
    expect(res.status).toBe(404)
  })

  it('returns 400 when check-in is already completed', async () => {
    mockCheckInFindUnique.mockResolvedValue({ id: 'ci-1', completedAt: new Date() })
    const res = await makeRequest({ token: 'tok-done', reflection: 'x', gratitude: 'y', intention: 'z' })
    expect(res.status).toBe(400)
  })
})

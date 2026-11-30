import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePermission } from '@/lib/auth'

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('test-drives:read')

    const { id } = params
    const testDrive = await db.get(
      'SELECT * FROM test_drive_requests WHERE id = ?',
      [id],
    )
    if (!testDrive) {
      return NextResponse.json({ error: 'Test drive not found' }, { status: 404 })
    }
    return NextResponse.json({ test_drive_request: testDrive })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to fetch test drive' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('test-drives:write')

    const { id } = params
    const body = await request.json()
    const { status } = body

    const existing = await db.get('SELECT id FROM test_drive_requests WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Test drive request not found' }, { status: 404 })
    }

    await db.run(
      `UPDATE test_drive_requests SET
        status = COALESCE(?, status),
        updated_at = datetime('now')
      WHERE id = ?`,
      [status || null, id],
    )

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [
        `audit-${Date.now()}`,
        'admin',
        'Updated test drive status',
        'test_drive_request',
        id,
        `Updated test drive ${id} status to ${status || 'unchanged'}`,
      ],
    )

    return NextResponse.json({ success: true, message: 'Test drive updated successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to update test drive' }, { status: 500 })
  }
}

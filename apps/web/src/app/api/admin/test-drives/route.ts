import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePermission } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    await requirePermission('test-drives:read')

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || undefined
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const offset = (page - 1) * limit

    let conditions = '1=1'
    const params: unknown[] = []

    if (status) {
      conditions += ' AND status = ?'
      params.push(status)
    }

    const testDrives = await db.query(
      `SELECT * FROM test_drive_requests WHERE ${conditions} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    const countResult = await db.query<{ count: number }>(
      `SELECT COUNT(*) as count FROM test_drive_requests WHERE ${conditions}`,
      params,
    )
    const total = countResult.rows[0]?.count || 0

    return NextResponse.json({
      test_drive_requests: testDrives.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to fetch test drives' }, { status: 500 })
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

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 })
    }

    const existing = await db.get('SELECT id FROM test_drive_requests WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Test drive request not found' }, { status: 404 })
    }

    await db.run(
      'UPDATE test_drive_requests SET status = ?, updated_at = datetime(\'now\') WHERE id = ?',
      [status, id],
    )

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Updated test drive', 'test_drive_request', id, `Updated test drive status to ${status}`],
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

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('test-drives:write')

    const { id } = params

    const existing = await db.get('SELECT id FROM test_drive_requests WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Test drive request not found' }, { status: 404 })
    }

    await db.run('DELETE FROM test_drive_requests WHERE id = ?', [id])

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Deleted test drive', 'test_drive_request', id, `Deleted test drive ${id}`],
    )

    return NextResponse.json({ success: true, message: 'Test drive deleted successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to delete test drive' }, { status: 500 })
  }
}

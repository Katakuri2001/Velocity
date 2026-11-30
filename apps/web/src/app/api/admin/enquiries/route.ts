import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePermission } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    await requirePermission('enquiries:read')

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

    const enquiries = await db.query(
      `SELECT * FROM enquiries WHERE ${conditions} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    const countResult = await db.query<{ count: number }>(
      `SELECT COUNT(*) as count FROM enquiries WHERE ${conditions}`,
      params,
    )
    const total = countResult.rows[0]?.count || 0

    return NextResponse.json({
      enquiries: enquiries.rows,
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
    return NextResponse.json({ error: 'Failed to fetch enquiries' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('enquiries:write')

    const { id } = params
    const body = await request.json()
    const { status } = body

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 })
    }

    const existing = await db.get('SELECT id FROM enquiries WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 })
    }

    await db.run(
      'UPDATE enquiries SET status = ?, updated_at = datetime(\'now\') WHERE id = ?',
      [status, id],
    )

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Updated enquiry', 'enquiry', id, `Updated enquiry status to ${status}`],
    )

    return NextResponse.json({ success: true, message: 'Enquiry updated successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('enquiries:write')

    const { id } = params

    const existing = await db.get('SELECT id FROM enquiries WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 })
    }

    await db.run('DELETE FROM enquiries WHERE id = ?', [id])

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Deleted enquiry', 'enquiry', id, `Deleted enquiry ${id}`],
    )

    return NextResponse.json({ success: true, message: 'Enquiry deleted successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to delete enquiry' }, { status: 500 })
  }
}

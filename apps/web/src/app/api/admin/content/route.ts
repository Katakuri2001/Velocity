import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePermission } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    await requirePermission('content:write')

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const offset = (page - 1) * limit

    const content = await db.query(
      `SELECT * FROM homepage_content ORDER BY section_key ASC LIMIT ? OFFSET ?`,
      [limit, offset],
    )

    const countResult = await db.query<{ count: number }>(
      'SELECT COUNT(*) as count FROM homepage_content',
    )
    const total = countResult.rows[0]?.count || 0

    return NextResponse.json({
      content: content.rows,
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
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission('content:write')

    const body = await request.json()
    const { section_key, title, subtitle, content, is_active } = body

    if (!section_key) {
      return NextResponse.json({ error: 'Section key is required' }, { status: 400 })
    }

    const existing = await db.get('SELECT id FROM homepage_content WHERE section_key = ?', [section_key])
    if (existing) {
      return NextResponse.json({ error: 'Section key already exists' }, { status: 409 })
    }

    await db.run(
      'INSERT INTO homepage_content (id, section_key, title, subtitle, content, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'), datetime(\'now\'))',
      [`content-${Date.now()}`, section_key, title || null, subtitle || null, content || null, is_active ? 1 : 0],
    )

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Created content', 'homepage_content', section_key, `Created content section: ${section_key}`],
    )

    return NextResponse.json({ success: true, message: 'Content created successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to create content' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('content:write')

    const { id } = params
    const body = await request.json()
    const { title, subtitle, content, is_active } = body

    const existing = await db.get('SELECT id FROM homepage_content WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 })
    }

    await db.run(
      'UPDATE homepage_content SET title = COALESCE(?, title), subtitle = COALESCE(?, subtitle), content = COALESCE(?, content), is_active = COALESCE(?, is_active), updated_at = datetime(\'now\') WHERE id = ?',
      [title, subtitle, content, is_active ? 1 : 0, id],
    )

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Updated content', 'homepage_content', id, `Updated content section ${id}`],
    )

    return NextResponse.json({ success: true, message: 'Content updated successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to update content' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    await requirePermission('content:write')

    const { id } = params

    const existing = await db.get('SELECT id FROM homepage_content WHERE id = ?', [id])
    if (!existing) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 })
    }

    await db.run('DELETE FROM homepage_content WHERE id = ?', [id])

    // Audit log
    await db.run(
      'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\'))',
      [`audit-${Date.now()}`, 'admin', 'Deleted content', 'homepage_content', id, `Deleted content ${id}`],
    )

    return NextResponse.json({ success: true, message: 'Content deleted successfully' })
  } catch (err: any) {
    if (err.message === 'Authentication required') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (err.message === 'Insufficient permissions') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Failed to delete content' }, { status: 500 })
  }
}

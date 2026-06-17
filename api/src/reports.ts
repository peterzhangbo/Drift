import { Env } from './index';
import postgres from 'postgres';

export async function createReport(request: Request, env: Env, userId: string): Promise<Response> {
  try {
    const { targetType, targetId, reason } = await request.json<{
      targetType: string;
      targetId: string;
      reason: string;
    }>();
    
    const sql = postgres(env.DB.connectionString);
    
    // Create report
    const report = await sql`
      INSERT INTO reports (target_type, target_id, reporter_id, reason, status)
      VALUES (${targetType}, ${targetId}, ${userId}, ${reason}, 'pending')
      RETURNING id, target_type, target_id, reporter_id, reason, status, created_at
    `;
    
    // Check if this target has too many reports (auto-hide threshold)
    const reportCount = await sql`
      SELECT COUNT(*) as count
      FROM reports
      WHERE target_id = ${targetId} AND status = 'pending'
    `;
    
    const count = parseInt(reportCount[0].count);
    
    // Auto-hide if 3 or more reports
    if (count >= 3) {
      if (targetType === 'bottle') {
        await sql`UPDATE bottles SET status = 'hidden' WHERE id = ${targetId}`;
      } else if (targetType === 'comment') {
        await sql`UPDATE comments SET status = 'hidden' WHERE id = ${targetId}`;
      }
      
      // Update report status to resolved
      await sql`UPDATE reports SET status = 'resolved' WHERE target_id = ${targetId}`;
    }
    
    return new Response(JSON.stringify({
      success: true,
      report: report[0]
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Create report error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create report' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

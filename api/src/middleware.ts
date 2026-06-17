import { Env } from './index';
import postgres from 'postgres';

export async function rateLimitMiddleware(
  request: Request,
  env: Env,
  userId: string,
  action: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const sql = postgres(env.DB.connectionString);
  
  // Count recent actions by this user
  const result = await sql`
    SELECT COUNT(*) as count
    FROM rate_limits
    WHERE 
      user_id = ${userId}
      AND action = ${action}
      AND timestamp > NOW() - INTERVAL '${windowMs} milliseconds'
  `;
  
  const count = parseInt(result[0].count);
  
  if (count >= limit) {
    return false; // Rate limit exceeded
  }
  
  // Record this action
  await sql`
    INSERT INTO rate_limits (user_id, action)
    VALUES (${userId}, ${action})
  `;
  
  return true; // Allowed
}

export async function auditLog(
  env: Env,
  userId: string | null,
  eventType: string,
  metadata: any = {}
): Promise<void> {
  const sql = postgres(env.DB.connectionString);
  
  await sql`
    INSERT INTO audit_events (user_id, event_type, metadata)
    VALUES (${userId}, ${eventType}, ${JSON.stringify(metadata)})
  `;
}

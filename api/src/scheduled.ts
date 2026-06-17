import { Env } from './index';
import postgres from 'postgres';

export async function handleScheduled(env: Env) {
  const sql = postgres(env.DB.connectionString);
  
  // 1. Soft delete expired bottles
  await sql`
    UPDATE bottles 
    SET status = 'expired' 
    WHERE expires_at < NOW() AND status = 'visible'
  `;
  
  // 2. Soft delete hidden content after 30 days (cleanup)
  await sql`
    UPDATE bottles 
    SET status = 'deleted' 
    WHERE status = 'hidden' AND created_at < NOW() - INTERVAL '30 days'
  `;
  
  console.log('Cleanup job executed');
}

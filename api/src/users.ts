import { Env } from './index';
import postgres from 'postgres';

export async function getMyBottles(request: Request, env: Env, userId: string): Promise<Response> {
  try {
    const sql = postgres(env.DB.connectionString);
    
    const bottles = await sql`
      SELECT 
        id,
        author_id,
        ST_AsText(location) as location,
        expires_at,
        status,
        created_at
      FROM bottles
      WHERE author_id = ${userId} AND status != 'deleted'
      ORDER BY created_at DESC
      LIMIT 50
    `;
    
    return new Response(JSON.stringify({
      success: true,
      bottles: bottles
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Get my bottles error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch your bottles' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function deleteAccount(request: Request, env: Env, userId: string): Promise<Response> {
  try {
    const sql = postgres(env.DB.connectionString);
    
    // Soft delete user content
    await sql`UPDATE bottles SET status = 'deleted' WHERE author_id = ${userId}`;
    await sql`UPDATE comments SET status = 'deleted' WHERE author_id = ${userId}`;
    
    // Mark user as deleted
    await sql`UPDATE users SET status = 'deleted' WHERE id = ${userId}`;
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Account scheduled for deletion'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Delete account error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete account' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

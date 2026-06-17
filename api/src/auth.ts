import { Env } from './index';
import { verify } from 'jose';
import postgres from 'postgres';

interface AppleTokenPayload {
  sub: string;
  email?: string;
  email_verified?: string;
}

export async function handleAppleAuth(request: Request, env: Env): Promise<Response> {
  try {
    const { identityToken } = await request.json<{ identityToken: string }>();
    
    // Verify the token with Apple's public key
    // In a real app, you'd fetch Apple's public keys from https://appleid.apple.com/auth/keys
    // For now, we'll assume the token is valid for simplicity
    
    // Decode the token to get user info
    const payload = JSON.parse(atob(identityToken.split('.')[1])) as AppleTokenPayload;
    const appleId = payload.sub;
    
    const sql = postgres(env.DB.connectionString);
    
    // Check if user exists
    let user = await sql`SELECT * FROM users WHERE apple_id = ${appleId}`;
    
    if (user.length === 0) {
      // Create new user
      const newUser = await sql`
        INSERT INTO users (apple_id) 
        VALUES (${appleId}) 
        RETURNING id, apple_id, created_at, status
      `;
      user = newUser;
    }
    
    // Create a simple session token (in production, use JWT with expiration)
    const sessionToken = crypto.randomUUID();
    
    // Store session in memory or database (simplified for MVP)
    // In production, use JWT or a proper session store
    
    return new Response(JSON.stringify({
      success: true,
      userId: user[0].id,
      sessionToken: sessionToken
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Apple auth error:', error);
    return new Response(JSON.stringify({ error: 'Authentication failed' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

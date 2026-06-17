import { Env } from './index';
import postgres from 'postgres';

export async function createBottle(request: Request, env: Env, userId: string): Promise<Response> {
  try {
    const { content, latitude, longitude, duration } = await request.json<{
      content: string;
      latitude: number;
      longitude: number;
      duration: string;
    }>();
    
    if (content.length > 200) {
      return new Response(JSON.stringify({ error: 'Content too long (max 200 characters)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    let expiresAt: Date;
    switch (duration) {
      case '7d':
        expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        break;
      case 'forever':
        expiresAt = new Date('2099-12-31T23:59:59Z');
        break;
      default:
        expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
    
    const sql = postgres(env.DB.connectionString);
    
    const bottle = await sql`
      INSERT INTO bottles (author_id, content, location, expires_at, status)
      VALUES (
        ${userId},
        ${content},
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326),
        ${expiresAt.toISOString()},
        'visible'
      )
      RETURNING id, author_id, content, ST_AsText(location) as location, expires_at, status, created_at
    `;
    
    return new Response(JSON.stringify({
      success: true,
      bottle: bottle[0]
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Create bottle error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create bottle' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function getNearbyBottles(request: Request, env: Env): Promise<Response> {
  try {
    const { latitude, longitude } = await request.json<{
      latitude: number;
      longitude: number;
    }>();
    
    const sql = postgres(env.DB.connectionString);
    
    const bottles = await sql`
      SELECT 
        id,
        author_id,
        ST_AsText(location) as location,
        expires_at,
        status,
        created_at,
        ST_Distance(
          location,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
        ) as distance
      FROM bottles
      WHERE 
        status = 'visible' 
        AND expires_at > NOW()
        AND ST_DWithin(
          location,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326),
          2000
        )
      ORDER BY distance ASC
      LIMIT 50
    `;
    
    return new Response(JSON.stringify({
      success: true,
      bottles: bottles
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Get nearby bottles error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch nearby bottles' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function openBottle(request: Request, env: Env, bottleId: string): Promise<Response> {
  try {
    const { latitude, longitude } = await request.json<{
      latitude: number;
      longitude: number;
    }>();
    
    const sql = postgres(env.DB.connectionString);
    
    const bottle = await sql`
      SELECT 
        id,
        author_id,
        content,
        ST_AsText(location) as location,
        expires_at,
        status,
        created_at,
        ST_Distance(
          location,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
        ) as distance
      FROM bottles
      WHERE 
        id = ${bottleId}
        AND status = 'visible'
        AND expires_at > NOW()
    `;
    
    if (bottle.length === 0) {
      return new Response(JSON.stringify({ error: 'Bottle not found or expired' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (bottle[0].distance > 200) {
      return new Response(JSON.stringify({ error: 'Too far to open bottle' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const comments = await sql`
      SELECT id, bottle_id, author_id, content, status, created_at
      FROM comments
      WHERE bottle_id = ${bottleId} AND status = 'visible'
      ORDER BY created_at ASC
    `;
    
    return new Response(JSON.stringify({
      success: true,
      bottle: bottle[0],
      comments: comments
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Open bottle error:', error);
    return new Response(JSON.stringify({ error: 'Failed to open bottle' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function deleteBottle(request: Request, env: Env, userId: string, bottleId: string): Promise<Response> {
  try {
    const sql = postgres(env.DB.connectionString);
    
    const bottle = await sql`SELECT author_id FROM bottles WHERE id = ${bottleId}`;
    
    if (bottle.length === 0) {
      return new Response(JSON.stringify({ error: 'Bottle not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (bottle[0].author_id !== userId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    await sql`UPDATE bottles SET status = 'deleted' WHERE id = ${bottleId}`;
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Bottle deleted'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Delete bottle error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete bottle' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function deleteComment(request: Request, env: Env, userId: string, commentId: string): Promise<Response> {
  try {
    const sql = postgres(env.DB.connectionString);
    
    const comment = await sql`SELECT author_id FROM comments WHERE id = ${commentId}`;
    
    if (comment.length === 0) {
      return new Response(JSON.stringify({ error: 'Comment not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (comment[0].author_id !== userId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    await sql`UPDATE comments SET status = 'deleted' WHERE id = ${commentId}`;
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Comment deleted'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Delete comment error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete comment' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function createComment(request: Request, env: Env, userId: string, bottleId: string): Promise<Response> {
  try {
    const { content, latitude, longitude } = await request.json<{
      content: string;
      latitude: number;
      longitude: number;
    }>();
    
    if (content.length > 100) {
      return new Response(JSON.stringify({ error: 'Comment too long (max 100 characters)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const sql = postgres(env.DB.connectionString);
    
    const bottle = await sql`SELECT id, status FROM bottles WHERE id = ${bottleId}`;
    if (bottle.length === 0 || bottle[0].status !== 'visible') {
      return new Response(JSON.stringify({ error: 'Bottle not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const distanceCheck = await sql`
      SELECT ST_Distance(
        location,
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
      ) as distance
      FROM bottles
      WHERE id = ${bottleId}
    `;
    
    if (distanceCheck[0].distance > 200) {
      return new Response(JSON.stringify({ error: 'Must be within 200m to comment' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const comment = await sql`
      INSERT INTO comments (bottle_id, author_id, content, status)
      VALUES (${bottleId}, ${userId}, ${content}, 'visible')
      RETURNING id, bottle_id, author_id, content, status, created_at
    `;
    
    return new Response(JSON.stringify({
      success: true,
      comment: comment[0]
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Create comment error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create comment' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

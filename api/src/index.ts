import { handleAppleAuth } from './auth';
import { createBottle, getNearbyBottles, openBottle, deleteBottle, deleteComment, createComment } from './bottles';
import { getMyBottles, deleteAccount } from './users';
import { createReport } from './reports';
import { rateLimitMiddleware, auditLog } from './middleware';
import { handleScheduled } from './scheduled';

export interface Env {
  DB: Hyperdrive;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    
    // Auth middleware mock
    const authHeader = request.headers.get('Authorization');
    const userId = authHeader ? authHeader.replace('Bearer ', '') : '00000000-0000-0000-0000-000000000000';
    
    if (url.pathname === '/auth/apple' && request.method === 'POST') {
      return handleAppleAuth(request, env);
    }
    
    if (url.pathname === '/bottles' && request.method === 'POST') {
      const allowed = await rateLimitMiddleware(request, env, userId, 'create_bottle', 10, 3600000);
      if (!allowed) return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
      await auditLog(env, userId, 'create_bottle');
      return createBottle(request, env, userId);
    }

    if (url.pathname === '/bottles/nearby' && request.method === 'POST') {
      const allowed = await rateLimitMiddleware(request, env, userId, 'get_nearby', 100, 60000);
      if (!allowed) return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
      await auditLog(env, userId, 'get_nearby');
      return getNearbyBottles(request, env);
    }

    const bottleOpenMatch = url.pathname.match(/^\/bottles\/([^/]+)\/open$/);
    if (bottleOpenMatch && request.method === 'POST') {
      const bottleId = bottleOpenMatch[1];
      const allowed = await rateLimitMiddleware(request, env, userId, 'open_bottle', 50, 60000);
      if (!allowed) return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
      await auditLog(env, userId, 'open_bottle', { bottleId });
      return openBottle(request, env, bottleId);
    }
    
    const bottleCommentMatch = url.pathname.match(/^\/bottles\/([^/]+)\/comments$/);
    if (bottleCommentMatch && request.method === 'POST') {
      const bottleId = bottleCommentMatch[1];
      const allowed = await rateLimitMiddleware(request, env, userId, 'create_comment', 20, 3600000);
      if (!allowed) return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
      await auditLog(env, userId, 'create_comment', { bottleId });
      return createComment(request, env, userId, bottleId);
    }

    const bottleDeleteMatch = url.pathname.match(/^\/bottles\/([^/]+)\/delete$/);
    if (bottleDeleteMatch && request.method === 'POST') {
      const bottleId = bottleDeleteMatch[1];
      await auditLog(env, userId, 'delete_bottle', { bottleId });
      return deleteBottle(request, env, userId, bottleId);
    }

    const commentDeleteMatch = url.pathname.match(/^\/comments\/([^/]+)\/delete$/);
    if (commentDeleteMatch && request.method === 'POST') {
      const commentId = commentDeleteMatch[1];
      await auditLog(env, userId, 'delete_comment', { commentId });
      return deleteComment(request, env, userId, commentId);
    }

    if (url.pathname === '/me/bottles' && request.method === 'GET') {
      return getMyBottles(request, env, userId);
    }
    
    if (url.pathname === '/me' && request.method === 'DELETE') {
      return deleteAccount(request, env, userId);
    }

    if (url.pathname === '/reports' && request.method === 'POST') {
      const allowed = await rateLimitMiddleware(request, env, userId, 'create_report', 5, 3600000);
      if (!allowed) return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
      await auditLog(env, userId, 'create_report');
      return createReport(request, env, userId);
    }

    return new Response('Not Found', { status: 404 });
  },
  
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    await handleScheduled(env);
  }
};

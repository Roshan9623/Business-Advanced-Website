import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { HttpError, assertSameOrigin } from './auth';
import { ValidationError } from './validate';
import { connectDB } from './db';

type Handler = (req: NextRequest, ctx: { params: any }) => Promise<Response | NextResponse>;

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Wraps a route handler: DB connection, same-origin check for writes, uniform error responses. */
export function route(fn: Handler): Handler {
  return async (req, ctx) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') assertSameOrigin();
      await connectDB();
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      if (e instanceof ValidationError) return json({ error: 'Please fix the highlighted fields', fields: e.fields }, 422);
      if (e instanceof ZodError) {
        const fields: Record<string, string> = {};
        e.issues.forEach((i) => { fields[i.path.join('.') || '_'] = i.message; });
        return json({ error: 'Please check the form and try again', fields }, 422);
      }
      if (e?.code === 11000) return json({ error: 'That value already exists (duplicate).', fields: e.keyPattern ? Object.fromEntries(Object.keys(e.keyPattern).map((k) => [k, 'Must be unique'])) : undefined }, 409);
      console.error('[api]', req.method, req.nextUrl.pathname, e);
      return json({ error: 'Something went wrong on the server' }, 500);
    }
  };
}

export async function readJson(req: NextRequest): Promise<any> {
  try { return await req.json(); } catch { throw new HttpError(400, 'Invalid JSON body'); }
}

export function pageParams(req: NextRequest, defLimit = 20) {
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || String(defLimit), 10) || defLimit));
  return { page, limit, skip: (page - 1) * limit, sp };
}

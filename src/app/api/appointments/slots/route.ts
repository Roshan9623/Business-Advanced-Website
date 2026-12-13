import { NextRequest } from 'next/server';
import { route, json } from '@/lib/api';
import { getSettings } from '@/lib/data';
import { nowInTz } from '@/lib/utils';
import { computeSlots } from '@/lib/slots';

export const dynamic = 'force-dynamic';

export const GET = route(async (req: NextRequest) => {
  const date = req.nextUrl.searchParams.get('date') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Invalid date' }, 400);
  const settings = await getSettings();
  const out = await computeSlots(date, settings, nowInTz(settings.timezone));
  return json(out);
});

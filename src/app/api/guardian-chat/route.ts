import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { guardianChat } from '@/ai/flows/guardian-chat';

const requestSchema = z.object({
  guardianId: z.string().min(1).max(64),
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'guardian']),
        text: z.string().max(4000),
      })
    )
    .max(12)
    .optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid guardian chat request', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await guardianChat(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    // The client falls back to the guardian's written responses when the
    // model channel is unavailable (for example, no API key configured).
    console.error('Guardian chat flow failed:', error);
    return NextResponse.json({ error: 'Guardian channel unavailable' }, { status: 503 });
  }
}

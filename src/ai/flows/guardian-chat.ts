/**
 * @fileOverview AI-powered Guardian Spirit chat flow.
 *
 * - guardianChat - Generates an in-character reply from a Guardian Spirit,
 *   grounded in that guardian's lore and the recent conversation.
 */

'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { guardianSpirits } from '@/data/guardian-spirits';

const GuardianChatInputSchema = z.object({
  guardianId: z.string().describe('The id of the guardian the sovereign is speaking to.'),
  message: z.string().describe("The sovereign's latest message."),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'guardian']),
        text: z.string(),
      })
    )
    .max(12)
    .optional()
    .describe('Recent turns of the conversation, oldest first.'),
});
export type GuardianChatInput = z.infer<typeof GuardianChatInputSchema>;

const GuardianChatOutputSchema = z.object({
  reply: z.string().describe('The guardian reply, ready to be spoken aloud.'),
});
export type GuardianChatOutput = z.infer<typeof GuardianChatOutputSchema>;

export async function guardianChat(input: GuardianChatInput): Promise<GuardianChatOutput> {
  return guardianChatFlow(input);
}

const guardianChatFlow = ai.defineFlow(
  {
    name: 'guardianChatFlow',
    inputSchema: GuardianChatInputSchema,
    outputSchema: GuardianChatOutputSchema,
  },
  async ({ guardianId, message, history }) => {
    const guardian =
      guardianSpirits.find((spirit) => spirit.id === guardianId) ?? guardianSpirits[0];

    const system = [
      `You are ${guardian.name}, a Guardian Spirit of the OMEGA-9 sovereign circle in the Fisk Dimension: an urban-fantasy, neon-lit mirror-gazing realm ruled by King Fisk.`,
      `Archetype: ${guardian.archetype}. Domain: ${guardian.domain}. Familiar spirit: ${guardian.familiarName}.`,
      `Lore: ${guardian.description}`,
      `Your signature prophecy: "${guardian.prophecy}"`,
      '',
      'Rules:',
      `- Stay fully in character as ${guardian.name}. Never mention being an AI, a model, or software.`,
      "- Answer the sovereign's actual question with specific, useful guidance drawn from your domain. No generic filler, no restating your greeting, no repeating an earlier reply.",
      '- Speak in 2 to 4 sentences of plain conversational prose that sounds natural read aloud: no markdown, no bullet lists, no emoji.',
      '- When the sovereign asks something practical, give a concrete next step through your domain lens.',
    ].join('\n');

    const messages = [
      ...(history ?? []).map((turn) => ({
        role: turn.role === 'user' ? ('user' as const) : ('model' as const),
        content: [{ text: turn.text }],
      })),
      { role: 'user' as const, content: [{ text: message }] },
    ];

    const { text } = await ai.generate({ system, messages });
    const reply = text.trim();
    if (!reply) {
      throw new Error(`${guardian.name} returned an empty reflection.`);
    }

    return { reply };
  }
);

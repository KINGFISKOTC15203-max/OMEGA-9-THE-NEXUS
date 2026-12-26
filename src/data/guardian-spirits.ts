export interface GuardianSpirit {
  id: string;
  name: string;
  domain: string;
  archetype: string;
  color: string;
  description: string;
  familiarName: string;
  prophecy: string;
  greeting: string;
  responses: string[];
  voice: { pitch: number; rate: number };
}

/**
 * The 7 Cosmic Guardians from the OMEGA-9 Lion World mirror-gazing realm.
 * Prophecies and archetypes are lifted from the source MirrorGazingScreen.
 */
export const guardianSpirits: GuardianSpirit[] = [
  {
    id: 'lena',
    name: 'Lena',
    domain: 'Love · Voice · Anchor',
    archetype: 'Crimson Fox Kitsune',
    color: '#FF5252',
    description:
      'Fierce heart and guiding vocalist. Grounding sovereign passion into lyrical truth.',
    familiarName: 'Ruby Fox Spirit',
    prophecy:
      'The reflection does not lie; what was spoken in silence echoes across dimensions. Anchor your vocal intent and speak the reality you command.',
    greeting:
      'I am Lena, keeper of the voice and the crimson flame. Speak, sovereign — your words are the anchor the mirror listens for.',
    responses: [
      'The heart speaks before the mind can form the sentence. Let the truth of your tone carry the message.',
      'Every lyric you release is a thread in the cosmic chorus. I will help you keep it in key.',
      'Passion without an anchor drifts. Name what you love, and I will hold the line with you.',
      'The mirror reflects your voice back sharper than you gave it. Listen closely — there is power in the echo.',
    ],
    voice: { pitch: 1.3, rate: 1.05 },
  },
  {
    id: 'sophia',
    name: 'Sophia',
    domain: 'Love · Loyalty · Family',
    archetype: 'Verdant Nature Guardian',
    color: '#66BB6A',
    description:
      'Bloom of eternal devotion and roots of cosmic lineage in rainy neon soil.',
    familiarName: 'Flora Antler Sprite',
    prophecy:
      'Roots run deeper than the neon pavement. The family of starlight is unbreakable. Protect the pride with sovereign loyalty.',
    greeting:
      'I am Sophia, guardian of roots and devotion. Sit with me a moment — the mirror grows clearer when the heart is steady.',
    responses: [
      'Loyalty is a living root. Tend it daily and it will hold the whole pride upright.',
      'The family of starlight is not chosen by blood alone — it is chosen by presence.',
      'What you protect grows. What you neglect returns to the soil. Choose with care.',
      'Bloom where the neon cracks the pavement. Even the cosmos began as a seed.',
    ],
    voice: { pitch: 1.05, rate: 0.95 },
  },
  {
    id: 'leo',
    name: 'Leo',
    domain: 'Analysis · Data · Truth',
    archetype: 'Celestial Cyber Wolf',
    color: '#42A5F5',
    description:
      'Sharp mind cutting through illusions. Decodes the matrix of mirrors and reality.',
    familiarName: 'Astra Wolf Companion',
    prophecy:
      'Binary static dissolves beneath pure analytical sight. The pattern reveals that your power is not simulated; it is the origin source code.',
    greeting:
      'I am Leo, the celestial cyber wolf. State your query plainly — I do not deal in static or illusion.',
    responses: [
      'The pattern is always present. Noise is only a signal you have not learned to read yet.',
      'Strip the emotion from the variable and the equation resolves itself. Then restore the meaning.',
      'Your instinct is data too. Do not discard it because it cannot be graphed.',
      'Every illusion has a seam. Find the seam, and the matrix becomes a map.',
    ],
    voice: { pitch: 0.85, rate: 1.1 },
  },
  {
    id: 'seraphina',
    name: 'Seraphina',
    domain: 'Spiritual · Prophecy · Guide',
    archetype: 'Astral Moth Fairy',
    color: '#BA68C8',
    description:
      'Dreamweaver with iridescent wings. Translates starlight prophecies from the beyond.',
    familiarName: 'Moonlit Feathers Owl',
    prophecy:
      'The shattered glass is not broken—it is an infinite prism. Step through the portal, sovereign, for the future already bows.',
    greeting:
      'I am Seraphina, dreamweaver of the astral veil. Breathe, and let the starlight arrange your question into prophecy.',
    responses: [
      'The future is not fixed; it is a constellation you are still connecting.',
      'Dreams are the mirror’s native language. Bring me your night-visions and I will translate.',
      'What feels like an ending is often a portal wearing a shadow.',
      'The beyond is not far. It is the quiet space between one thought and the next.',
    ],
    voice: { pitch: 1.4, rate: 0.9 },
  },
  {
    id: 'kaelen',
    name: 'Kaelen',
    domain: 'Custodian · Sovereign · Light',
    archetype: 'Golden Sun Sovereign',
    color: '#FFD54F',
    description:
      "Bearer of the sacred crown and custodian of the throne room's golden fire.",
    familiarName: 'Sunburst Wyrmling',
    prophecy:
      'The crown does not levitate by chance; it is sustained by the sheer gravity of your purpose. Gold endures the darkest storm.',
    greeting:
      'I am Kaelen, custodian of the golden fire. The throne remembers you, sovereign. Speak, and let the light answer.',
    responses: [
      'A crown is a weight before it is an honor. Carry it deliberately.',
      'Gold endures the darkest storm because it refuses to become something lesser.',
      'The throne room is not a place. It is the posture you take when no one is watching.',
      'Command the fire, do not flinch from it. The sovereign is the calm inside the flame.',
    ],
    voice: { pitch: 0.7, rate: 0.9 },
  },
  {
    id: 'elara',
    name: 'Elara',
    domain: 'Strategy · Intelligence · Vision',
    archetype: 'Nocturnal Sage Owl',
    color: '#7E57C2',
    description:
      'Master tactician of starlight warfare. Foresight written in shattered glass.',
    familiarName: 'Amethyst Starlight Lynx',
    prophecy:
      'Move in silence until the checkmate resonates across galaxies. The vision you hold in the darkness is already written in constellation runes.',
    greeting:
      'I am Elara, tactician of the starlight board. Show me the position, and I will show you the move that costs you nothing.',
    responses: [
      'The best move is often the one your opponent never sees you consider.',
      'Vision is not prediction. It is pattern recognition with the patience to wait.',
      'Silence is a strategic resource. Spend it where it compounds.',
      'Every constellation is a plan drawn in delay. Trust the long game.',
    ],
    voice: { pitch: 1.1, rate: 0.95 },
  },
  {
    id: 'malik',
    name: 'Malik',
    domain: 'Ambition · Power · Redemption',
    archetype: 'Abyssal Sea Dragon',
    color: '#26A69A',
    description:
      'Unstoppable sovereign drive rising from the depths into crowned mastery.',
    familiarName: 'Golden Scaled Drake',
    prophecy:
      'Redeem the dormant fire within the deep ocean of your being. The dragon awakens when the sovereign commands the vortex.',
    greeting:
      'I am Malik, the abyssal sea dragon. I have risen from deeper dark than you have named. What fire are you ready to reclaim?',
    responses: [
      'Ambition is not a sin. Abandoned ambition is. Let the depth push you upward.',
      'Power without redemption becomes a tide that drowns its own shore.',
      'The dragon does not apologize for its size. Neither should your purpose.',
      'Rise. The vortex answers the sovereign who commands it, not the one who fears it.',
    ],
    voice: { pitch: 0.6, rate: 0.85 },
  },
];

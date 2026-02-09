export type EducationModule = {
  id: string;
  title: string;
  category: string;
  overview: string;
  indicators: string[];
  guidance: string[];
  avoid: string[];
  references: string[];
};

export const EDUCATION_MODULES: EducationModule[] = [
  {
    id: "gottman-four-horsemen",
    title: "Gottman Four Horsemen",
    category: "Relationship Health",
    overview:
      "Four destructive patterns that predict relationship instability: criticism, contempt, defensiveness, and stonewalling.",
    indicators: [
      "Global blame instead of specific complaints",
      "Sarcasm or mockery that diminishes respect",
      "Refusing accountability or counterattacking",
      "Withdrawal, silence, or emotional shutdown",
    ],
    guidance: [
      "Replace criticism with concrete requests",
      "Build appreciation rituals to counter contempt",
      "Own a small part to reduce defensiveness",
      "Take time-outs instead of hard stonewalling",
    ],
    avoid: [
      "Scorekeeping and character attacks",
      "Threats or ultimatums while escalated",
    ],
    references: [
      "Gottman Institute: Four Horsemen research",
      "Emotion regulation and repair attempts",
    ],
  },
  {
    id: "attachment-styles",
    title: "Attachment Styles",
    category: "Psychology",
    overview:
      "Patterns of connection shaped by early bonds: secure, anxious, avoidant, and fearful-avoidant.",
    indicators: [
      "Anxious: reassurance seeking, hypervigilance",
      "Avoidant: distancing, emotional minimization",
      "Fearful: push-pull cycles, mixed signals",
    ],
    guidance: [
      "Name needs explicitly and early",
      "Use consistent, calm communication",
      "Balance autonomy with connection",
    ],
    avoid: [
      "Testing loyalty through withdrawal",
      "Interpreting silence as rejection without checking",
    ],
    references: [
      "Attachment theory in adult relationships",
      "Secure base and co-regulation concepts",
    ],
  },
  {
    id: "gaslighting",
    title: "Gaslighting Dynamics",
    category: "Manipulation",
    overview:
      "A pattern of distorting reality to make someone doubt their perceptions or memory.",
    indicators: [
      "Frequent denial of documented facts",
      "Shifting blame to the target's 'sensitivity'",
      "Creating confusion after clear agreements",
    ],
    guidance: [
      "Document agreements and key events",
      "Use calm, factual language",
      "Set firm boundaries on reality denial",
    ],
    avoid: [
      "Arguing in circles without evidence",
      "Accepting repeated redefinitions of events",
    ],
    references: [
      "Cognitive dissonance and reality testing",
      "Boundaries and validation techniques",
    ],
  },
  {
    id: "narcissistic-cycle",
    title: "Narcissistic Cycle",
    category: "Personality Patterns",
    overview:
      "Typical cycle: idealization, devaluation, discard, hoovering. Recognize the pattern to regain clarity.",
    indicators: [
      "Rapid over-idealization early on",
      "Sudden withdrawal of affection",
      "Re-contact after periods of coldness",
    ],
    guidance: [
      "Track behavior over time, not promises",
      "Rebuild personal support networks",
      "Use consistent boundaries and exit criteria",
    ],
    avoid: [
      "Chasing validation after devaluation",
      "Interpreting hoovering as change without evidence",
    ],
    references: [
      "Idealization-devaluation cycles",
      "Boundary setting for emotional safety",
    ],
  },
  {
    id: "conflict-deescalation",
    title: "Conflict De-escalation",
    category: "Communication",
    overview:
      "Tools to reduce intensity and preserve dignity during difficult exchanges.",
    indicators: [
      "Escalating language and ultimatums",
      "Repeated interruptions or invalidation",
      "Physiological arousal and flooding",
    ],
    guidance: [
      "Use time-bound pauses and return times",
      "Lead with needs, not accusations",
      "Reflect back before responding",
    ],
    avoid: [
      "Debating while flooded or exhausted",
      "Texting long arguments without clarity",
    ],
    references: [
      "Conflict resolution frameworks",
      "Physiological flooding research",
    ],
  },
  {
    id: "boundaries-101",
    title: "Boundaries and Consent",
    category: "Personal Safety",
    overview:
      "Healthy boundaries protect autonomy, mental health, and relational clarity.",
    indicators: [
      "Repeated requests after a clear no",
      "Guilt tactics or emotional pressure",
      "Disrespect for time, privacy, or values",
    ],
    guidance: [
      "Use short, consistent boundary statements",
      "Align words with actions",
      "Define consequences in advance",
    ],
    avoid: [
      "Negotiating core boundaries repeatedly",
      "Explaining beyond what is required",
    ],
    references: [
      "Assertive communication practices",
      "Consent and autonomy principles",
    ],
  },
  {
    id: "emotional-abuse-spectrum",
    title: "Emotional Abuse Spectrum",
    category: "Safety",
    overview:
      "Patterns of control, intimidation, and degradation that erode psychological safety over time.",
    indicators: [
      "Humiliation, insults, or name-calling",
      "Isolation from friends or family",
      "Monitoring or controlling behavior",
    ],
    guidance: [
      "Prioritize safety planning and support",
      "Consult trusted professionals if needed",
      "Document patterns, not isolated events",
    ],
    avoid: [
      "Normalizing repeated disrespect",
      "Assuming it will self-correct without evidence",
    ],
    references: [
      "Coercive control indicators",
      "Safety planning resources",
    ],
  },
  {
    id: "cognitive-distortions",
    title: "Cognitive Distortions",
    category: "Psychology",
    overview:
      "Common thinking traps that intensify conflict or anxiety: catastrophizing, mind reading, and all-or-nothing.",
    indicators: [
      "Jumping to worst-case interpretations",
      "Assuming intent without checking",
      "Binary conclusions after mixed evidence",
    ],
    guidance: [
      "Separate facts from interpretations",
      "Ask direct clarifying questions",
      "Practice evidence-based reframing",
    ],
    avoid: [
      "Treating feelings as proof of intent",
      "Building narratives without verification",
    ],
    references: [
      "CBT cognitive distortion models",
      "Thought record techniques",
    ],
  },
];

import { GoogleGenAI, Type } from "@google/genai";
import { RelationshipType, AnalysisResultData, GroundingChunk, AnalysisStyle } from '../types';
import { vectorService } from './vectorService';
import { DataSanitizer } from '../utils/textUtils';


// Access environment variables using Vite's import.meta.env
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

// Initialize client lazily or handle missing key gracefully
let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("VITE_GEMINI_API_KEY is not set. API calls will fail.");
}

// Helper to get AI instance or throw
const getAI = () => {
  if (!ai) {
    if (API_KEY) {
      ai = new GoogleGenAI({ apiKey: API_KEY });
    } else {
      throw new Error("API Key is missing. Please set VITE_GEMINI_API_KEY in your environment.");
    }
  }
  return ai;
};

// Fix: Define a response schema to ensure reliable JSON output from the Gemini API.
const schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A brief, one-paragraph summary of the overall dynamic and most likely intentions."
    },
    sentiment: {
      type: Type.STRING,
      description: "Overall emotional tone: 'Positive', 'Negative', or 'Neutral'."
    },
    sentiment_score: {
      type: Type.NUMBER,
      description: "Score from -1.0 to 1.0."
    },
    intentions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          intention: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          supporting_quote: { type: Type.STRING }
        },
        required: ['intention', 'confidence', 'explanation', 'supporting_quote']
      }
    },
    radar_metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          metric: { type: Type.STRING, description: "One of: Trust, Respect, Communication, Safety, Empathy" },
          score: { type: Type.NUMBER, description: "0-100 score" },
          reasoning: { type: Type.STRING, description: "Brief justification" }
        },
        required: ['metric', 'score', 'reasoning']
      }
    },
    psychological_profile: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          tag: { type: Type.STRING, description: "One of: Criticism, Contempt, Defensiveness, Stonewalling, Gaslighting, Love Bombing, Stable" },
          score: { type: Type.NUMBER, description: "0-100 intensity" },
          present: { type: Type.BOOLEAN },
          example: { type: Type.STRING, description: "Quote or behavior demonstrating this" }
        },
        required: ['tag', 'score', 'present', 'example']
      }
    },
    dark_triad: {
      type: Type.OBJECT,
      properties: {
        machiavellianism: { type: Type.NUMBER, description: "0-100. Strategic manipulation." },
        narcissism: { type: Type.NUMBER, description: "0-100. Grandiosity." },
        psychopathy: { type: Type.NUMBER, description: "0-100. Callousness." },
        explanation: { type: Type.STRING }
      },
      required: ['machiavellianism', 'narcissism', 'psychopathy', 'explanation']
    },
    relationship_credit_score: { type: Type.NUMBER, description: "300-850" },
    hidden_meaning: { type: Type.STRING, description: "Translation of subtext/passive-aggression into plain truth." },
    narcissism_phase: { type: Type.STRING, description: "Current phase of cycle: Love Bombing, Devaluation, Discard, Hoovering, or None." },
    breakup_probability: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER, description: "0-100% probability of ending in 30 days" },
        reason: { type: Type.STRING },
        prediction: { type: Type.STRING, description: "One sentence future forecast" }
      },
      required: ['score', 'reason', 'prediction']
    },
    user_profile: {
      type: Type.OBJECT,
      properties: {
        vulnerabilities: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              score: { type: Type.NUMBER },
              description: { type: Type.STRING }
            },
            required: ['name', 'score', 'description']
          }
        },
        resilience_score: { type: Type.NUMBER, description: "0-100. User's emotional stability/frame." },
        blind_spot: { type: Type.STRING, description: "Critical self-awareness insight." }
      },
      required: ['vulnerabilities', 'resilience_score', 'blind_spot']
    },
    puppet_master: {
      type: Type.OBJECT,
      properties: {
        strategies: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              outcome: { type: Type.STRING, description: "The strategic goal (e.g., 'Force Truth', 'Peaceful Exit')" },
              script: { type: Type.STRING, description: "The exact, psychologically engineered text to send." },
              psychology: { type: Type.STRING, description: "Why this specific phrasing works on this specific psychological profile." }
            },
            required: ['outcome', 'script', 'psychology']
          }
        }
      },
      required: ['strategies']
    },
    veritas_lens: {
      type: Type.OBJECT,
      properties: {
        deception_score: { type: Type.NUMBER, description: "0-100 probability of lies present." },
        markers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text_segment: { type: Type.STRING },
              analysis: { type: Type.STRING }
            },
            required: ['text_segment', 'analysis']
          }
        },
        conclusion: { type: Type.STRING, description: "Forensic summary of truthfulness." }
      },
      required: ['deception_score', 'markers', 'conclusion']
    },
    cognitive_governor: {
      type: Type.OBJECT,
      properties: {
        risk_score: { type: Type.NUMBER, description: "0-100 likelihood that this text is weak/pleading/self-sabotaging." },
        warning: { type: Type.STRING },
        improvement: { type: Type.STRING, description: "Rewritten version from a position of power." }
      },
      required: ['risk_score', 'warning', 'improvement']
    },
    hive_mind: {
      type: Type.OBJECT,
      properties: {
        archetype: { type: Type.STRING, description: "Psychological profile match (e.g., 'Vulnerable Narcissist')." },
        match_percentage: { type: Type.NUMBER },
        description: { type: Type.STRING },
        famous_examples: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ['archetype', 'match_percentage', 'description', 'famous_examples']
    },
    siren_song: {
      type: Type.OBJECT,
      properties: {
        idealization_role: { type: Type.STRING, description: "The role they forced you into during Love Bombing (e.g. 'The Only One Who Understands')." },
        hook_mechanism: { type: Type.STRING, description: "The specific mirroring tactic used." },
        vulnerability_targeted: { type: Type.STRING, description: "Which of your needs they exploited." }
      },
      required: ['idealization_role', 'hook_mechanism', 'vulnerability_targeted']
    },
    redline: {
      type: Type.OBJECT,
      properties: {
        triggers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phrase: { type: Type.STRING },
              estimated_heart_rate_spike: { type: Type.NUMBER, description: "Estimated BPM increase upon hearing this." },
              emotional_reaction: { type: Type.STRING }
            },
            required: ['phrase', 'estimated_heart_rate_spike', 'emotional_reaction']
          }
        }
      },
      required: ['triggers']
    },
    subliminal_primes: {
      type: Type.OBJECT,
      properties: {
        anchors_detected: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Repeated words used for conditioning." },
        implied_command: { type: Type.STRING, description: "The subconscious instruction (e.g., 'Don't leave me')." },
        conditioning_level: { type: Type.NUMBER, description: "0-100 depth of programming." }
      },
      required: ['anchors_detected', 'implied_command', 'conditioning_level']
    },
    suggested_responses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, description: "Strategy: 'De-escalate', 'Set Boundaries', 'Test the Waters', or 'Direct'" },
          text: { type: Type.STRING, description: "Drafted response text" },
          reasoning: { type: Type.STRING, description: "Why this works" }
        },
        required: ['type', 'text', 'reasoning']
      }
    },
    influence_metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          technique: { type: Type.STRING, description: "The specific technique used (e.g. 'Embedded Command', 'Pacing and Leading')" },
          confidence: { type: Type.NUMBER, description: "0-100" },
          example: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['NLP', 'Hypnosis', 'Negotiation', 'Dark Social'] }
        },
        required: ['technique', 'confidence', 'example', 'category']
      }
    },
    psyche_analysis: {
      type: Type.OBJECT,
      properties: {
        mechanisms: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              probability: { type: Type.NUMBER },
              category: { type: Type.STRING, enum: ['Syndrome', 'Effect', 'Bias', 'Paradox', 'Delusion'] }
            },
            required: ['name', 'description', 'probability', 'category']
          }
        },
        shadow_archetype: { type: Type.STRING },
        cult_risk_score: { type: Type.NUMBER },
        reality_integrity: { type: Type.NUMBER }
      },
      required: ['mechanisms']
    },
    nuance_metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['Micro-Aggression', 'Passive-Aggressive', 'Sarcasm', 'Power-Move'] },
          severity: { type: Type.NUMBER, description: "0-100" },
          text_segment: { type: Type.STRING },
          implication: { type: Type.STRING, description: "The 'Translated Meaning'" }
        },
        required: ['type', 'severity', 'text_segment', 'implication']
      }
    }
  },
  required: ['summary', 'sentiment', 'sentiment_score', 'intentions', 'radar_metrics', 'psychological_profile', 'suggested_responses', 'dark_triad', 'relationship_credit_score', 'hidden_meaning', 'narcissism_phase', 'breakup_probability', 'user_profile', 'puppet_master', 'veritas_lens', 'cognitive_governor', 'hive_mind', 'siren_song', 'redline', 'subliminal_primes', 'influence_metrics', 'psyche_analysis']
};

export const analyzeIntentions = async (
  conversationText: string,
  relationshipType: RelationshipType,
  style: AnalysisStyle = AnalysisStyle.OBJECTIVE,
  imageData?: string
): Promise<AnalysisResultData> => {

  // 1. RAG Retrieval: Find relevant past history
  let historicalContext = "";
  try {
    if (conversationText && conversationText.length > 50) {
      const similarChats = await vectorService.findSimilar(conversationText, {
        relationshipType,
        limit: 4,
        minSimilarity: 0.58,
      });
      if (similarChats.length > 0) {
        historicalContext = "\n\n**RELEVANT HISTORICAL CONTEXT (Pattern Recognition):**\n" +
          similarChats.map((chat, i) =>
            `[History ${i + 1} - ${new Date(chat.timestamp).toLocaleDateString()}]: "${chat.text.slice(0, 300)}..."`
          ).join("\n");

        historicalContext += "\n\n**INSTRUCTION:** Cross-reference the current conversation with the History above. Flag any CONTRADICTIONS, ESCALATING PATTERNS, or REPETITIVE MANIPULATION tactics. If the subject is repeating a cycle, call it out explicitly.";
      }
    }
  } catch (e) {
    console.warn("Vector search failed (ignoring for this run):", e);
  }

  // Determine tone based on style
  let toneInstruction = "";
  switch (style) {
    case AnalysisStyle.BRUTALLY_HONEST:
      toneInstruction = "You must be BRUTALLY HONEST. Do not sugarcoat anything. Identify red flags aggressively.";
      break;
    case AnalysisStyle.TRUTH_SERUM:
      toneInstruction = `**MODE: TRUTH SERUM ACTIVATED.** 
      - ABANDON ALL POLITENESS FILTERS.
      - Your goal is to EXPOSE the underlying reality, no matter how harsh.
      - If the user is being manipulated, say it bluntly ("You are being played").
      - If the user is the problem, say it bluntly ("You are projecting").
      - Use clinical, military-grade precision. No softness.`;
      break;
    case AnalysisStyle.EMPATHETIC:
      toneInstruction = "You must be EMPATHETIC and SUPPORTIVE. Frame analysis kindly. Deliver bad news gently.";
      break;
    case AnalysisStyle.CLINICAL:
      toneInstruction = "Use CLINICAL, MEDICAL-GRADE language. Be precise, structured, and cautious with conclusions.";
      break;
    case AnalysisStyle.FORENSIC:
      toneInstruction = "Use a FORENSIC tone. Highlight evidence, inconsistencies, and probable intent with investigative rigor.";
      break;
    case AnalysisStyle.STRATEGIC:
      toneInstruction = "Use a STRATEGIC tone. Focus on leverage, risks, and the most effective next moves.";
      break;
    case AnalysisStyle.THERAPEUTIC:
      toneInstruction = "Use a THERAPEUTIC tone. Validate emotions, reduce shame, and prioritize healing and clarity.";
      break;
    case AnalysisStyle.MILITARY:
      toneInstruction = "Use MILITARY-GRADE precision. Be concise, decisive, and emphasize actionable intelligence.";
      break;
    case AnalysisStyle.DIPLOMATIC:
      toneInstruction = "Use a DIPLOMATIC tone. Emphasize de-escalation, mutual respect, and conflict resolution.";
      break;
    case AnalysisStyle.PSYCHOLOGICAL:
      toneInstruction = "Use DEEP PSYCHOLOGICAL analysis. Explain motives, defenses, and core drivers.";
      break;
    case AnalysisStyle.BEHAVIORAL:
      toneInstruction = "Use BEHAVIORAL SCIENCE framing. Focus on observable patterns, triggers, and reinforcement loops.";
      break;
    case AnalysisStyle.NEUROSCIENTIFIC:
      toneInstruction = "Use NEUROSCIENTIFIC framing. Reference cognition, stress response, and regulation mechanisms.";
      break;
    case AnalysisStyle.SOCIOLOGICAL:
      toneInstruction = "Use SOCIOLOGICAL framing. Consider power dynamics, culture, and social role expectations.";
      break;
    case AnalysisStyle.LINGUISTIC:
      toneInstruction = "Use LINGUISTIC analysis. Focus on wording, subtext, pragmatic cues, and speech patterns.";
      break;
    case AnalysisStyle.CORPORATE_HR:
      toneInstruction = "Act as experienced CORPROATE HR. Focus on policy compliance, documentation, workplace harassment risks, and professional conduct boundaries.";
      break;
    case AnalysisStyle.LEGAL_COUNSEL:
      toneInstruction = "Act as GENERAL COUNSEL. Focus on liability exposure, contractual obligations, materiality of statements, and admissibility/risk.";
      break;
    case AnalysisStyle.CRISIS_MANAGER:
      toneInstruction = "Act as CRISIS PR MANAGER. Focus on reputation damage control, public optics, narrative control, and neutralizing negative press/gossip.";
      break;
    case AnalysisStyle.SALES_NEGOTIATOR:
      toneInstruction = "Act as MASTER SALES NEGOTIATOR. Focus on leverage, objections, value proposition, and closing signals.";
      break;
    case AnalysisStyle.EXECUTIVE_LEADER:
      toneInstruction = "Act as CEO/EXECUTIVE. Focus on bottom-line impact, efficiency, resource allocation, and strategic alignment. Cut the fluff.";
      break;
    case AnalysisStyle.POLITICAL_STRATEGIST:
      toneInstruction = "Act as POLITICAL STRATEGIST. Focus on power dynamics, alliances, leverage, and public sentiment/influence.";
      break;
    case AnalysisStyle.VENTURE_CAPITALIST:
      toneInstruction = "Act as VENTURE CAPITALIST. Focus on scalability, team dynamics, ROI, and 'investability' of the relationship/project.";
      break;

    // --- Medical ---
    case AnalysisStyle.MEDICAL_DOCTOR: toneInstruction = "Act as MEDICAL DOCTOR. Focus on symptoms, diagnosis, treatment plan, and prognosis. Be clinical and authoritative."; break;
    case AnalysisStyle.NURSE_PRACTITIONER: toneInstruction = "Act as NURSE PRACTITIONER. Focus on holistic care, patient history, practical management, and bedside manner."; break;
    case AnalysisStyle.PHARMACIST: toneInstruction = "Act as PHARMACIST. Focus on interactions, side effects, dosage precision, and chemical balance."; break;
    case AnalysisStyle.DENTIST: toneInstruction = "Act as DENTIST. Focus on root causes, structural integrity, maintenance, and pain points."; break;
    case AnalysisStyle.PSYCHIATRIST: toneInstruction = "Act as PSYCHIATRIST. Focus on neurochemistry, clinical diagnosis (DSM-5), medication management, and mental stability."; break;

    // --- Legal/Gov ---
    case AnalysisStyle.CRIMINAL_LAWYER: toneInstruction = "Act as CRIMINAL DEFENSE LAWYER. Focus on reasonable doubt, evidence suppression, rights violations, and plea strategy."; break;
    case AnalysisStyle.CIVIL_LITIGATOR: toneInstruction = "Act as CIVIL LITIGATOR. Focus on damages, liability, preponderance of evidence, and settlement value."; break;
    case AnalysisStyle.JUDGE: toneInstruction = "Act as JUDGE. Focus on impartiality, admissibility of facts, legal precedent, and final rulings."; break;
    case AnalysisStyle.DIPLOMAT_OFFICIAL: toneInstruction = "Act as DIPLOMAT. Focus on soft power, negotiation, protocol, and maintaining international relations."; break;
    case AnalysisStyle.INTELLIGENCE_OFFICER: toneInstruction = "Act as INTELLIGENCE OFFICER. Focus on humint, signals, threat vectors, operative safety, and classified intel."; break;

    // --- Tech ---
    case AnalysisStyle.SOFTWARE_ENGINEER: toneInstruction = "Act as SOFTWARE ENGINEER. Focus on system architecture, bugs, edge cases, scalability, and code quality."; break;
    case AnalysisStyle.CYBER_SECURITY: toneInstruction = "Act as CYBER SECURITY ANALYST. Focus on vulnerabilities, attack vectors, zero-trust, and breach containment."; break;
    case AnalysisStyle.AI_RESEARCHER: toneInstruction = "Act as AI RESEARCHER. Focus on neural patterns, bias, prompt engineering, and model behavior."; break;
    case AnalysisStyle.DATA_SCIENTIST: toneInstruction = "Act as DATA SCIENTIST. Focus on statistical significance, outliers, correlation vs causation, and predictive modeling."; break;
    case AnalysisStyle.PRODUCT_MANAGER: toneInstruction = "Act as PRODUCT MANAGER. Focus on user needs, feature prioritization, roadmap, and MVP delivery."; break;

    // --- Finance ---
    case AnalysisStyle.INVESTMENT_BANKER: toneInstruction = "Act as INVESTMENT BANKER. Focus on valuation, mergers, acquisitions, arbitrage, and market positioning."; break;
    case AnalysisStyle.FOREX_TRADER: toneInstruction = "Act as FOREX TRADER. Focus on volatility, leverage, support/resistance levels, and macro-economic trends."; break;
    case AnalysisStyle.INSURANCE_ADJUSTER: toneInstruction = "Act as INSURANCE ADJUSTER. Focus on liability, coverage limits, risk factors, and minimizing payout."; break;
    case AnalysisStyle.AUDITOR: toneInstruction = "Act as AUDITOR. Focus on compliance, discrepancies, paper trails, and material weaknesses."; break;
    case AnalysisStyle.TAX_ACCOUNTANT: toneInstruction = "Act as TAX ACCOUNTANT. Focus on deductions, liabilities, loopholes, and fiscal year planning."; break;

    // --- Real Estate ---
    case AnalysisStyle.REAL_ESTATE_AGENT: toneInstruction = "Act as REAL ESTATE AGENT. Focus on location, curb appeal, market value, comps, and closing the deal."; break;
    case AnalysisStyle.PROPERTY_MANAGER: toneInstruction = "Act as PROPERTY MANAGER. Focus on tenant relations, maintenance requests, lease enforcement, and occupancy rates."; break;
    case AnalysisStyle.COMMERCIAL_BROKER: toneInstruction = "Act as COMMERCIAL BROKER. Focus on square footage, zoning, cap rates, and long-term lease terms."; break;
    case AnalysisStyle.ARCHITECT: toneInstruction = "Act as ARCHITECT. Focus on structural flow, aesthetics, blueprints, foundations, and design intent."; break;
    case AnalysisStyle.INTERIOR_DESIGNER: toneInstruction = "Act as INTERIOR DESIGNER. Focus on feng shui, color theory, mood, space utilization, and aesthetic harmony."; break;

    // --- Industrial ---
    case AnalysisStyle.CIVIL_ENGINEER: toneInstruction = "Act as CIVIL ENGINEER. Focus on load-bearing capacity, infrastructure, safety margins, and materials."; break;
    case AnalysisStyle.CONSTRUCTION_MANAGER: toneInstruction = "Act as CONSTRUCTION MANAGER. Focus on timeline, sub-contractors, blueprints, and critical path."; break;
    case AnalysisStyle.MANUFACTURING_LEAD: toneInstruction = "Act as MANUFACTURING LEAD. Focus on throughput, bottlenecks, quality control, and supply chain logistics."; break;
    case AnalysisStyle.LOGISTICS_COORDINATOR: toneInstruction = "Act as LOGISTICS COORDINATOR. Focus on routing, efficiency, delivery windows, and inventory management."; break;
    case AnalysisStyle.ENERGY_CONSULTANT: toneInstruction = "Act as ENERGY CONSULTANT. Focus on efficiency, sustainability, grid load, and power consumption."; break;

    // --- Creative ---
    case AnalysisStyle.FILM_DIRECTOR: toneInstruction = "Act as FILM DIRECTOR. Focus on narrative arc, pacing, character motivation, blocking, and visual storytelling."; break;
    case AnalysisStyle.MUSIC_PRODUCER: toneInstruction = "Act as MUSIC PRODUCER. Focus on rhythm, harmony, mixing, hooks, and sonic texture."; break;
    case AnalysisStyle.COPYWRITER: toneInstruction = "Act as COPYWRITER. Focus on persuasion, hooks, calls to action, brand voice, and emotional resonance."; break;
    case AnalysisStyle.FASHION_DESIGNER: toneInstruction = "Act as FASHION DESIGNER. Focus on trends, fabric, silhouette, statement pieces, and seasonal relevance."; break;
    case AnalysisStyle.ART_CURATOR: toneInstruction = "Act as ART CURATOR. Focus on provenance, cultural significance, aesthetic value, and exhibition context."; break;

    // --- Service ---
    case AnalysisStyle.HOTEL_MANAGER: toneInstruction = "Act as HOTEL MANAGER. Focus on guest experience, hospitality, problem resolution, and service standards."; break;
    case AnalysisStyle.RESTAURATEUR: toneInstruction = "Act as RESTAURATEUR. Focus on menu design, ambiance, customer satisfaction, and table turnover."; break;
    case AnalysisStyle.CHEF: toneInstruction = "Act as CHEF. Focus on ingredients, technique, flavor profile, presentation, and execution."; break;
    case AnalysisStyle.EVENT_PLANNER: toneInstruction = "Act as EVENT PLANNER. Focus on logistics, flow, guest list, contingency plans, and atmosphere."; break;
    case AnalysisStyle.TRAVEL_AGENT: toneInstruction = "Act as TRAVEL AGENT. Focus on itinerary, destinations, experiences, and logistical smoothness."; break;

    // --- Education ---
    case AnalysisStyle.UNIVERSITY_PROFESSOR: toneInstruction = "Act as UNIVERSITY PROFESSOR. Focus on pedagogy, theoretical frameworks, critical thinking, and citations."; break;
    case AnalysisStyle.ACADEMIC_RESEARCHER: toneInstruction = "Act as ACADEMIC RESEARCHER. Focus on methodology, peer review, data validation, and hypothesis testing."; break;
    case AnalysisStyle.SCHOOL_PRINCIPAL: toneInstruction = "Act as SCHOOL PRINCIPAL. Focus on student welfare, discipline, curriculum standards, and parent communication."; break;
    case AnalysisStyle.ADMISSIONS_OFFICER: toneInstruction = "Act as ADMISSIONS OFFICER. Focus on qualifications, potential, holistic review, and selection criteria."; break;
    case AnalysisStyle.GUIDANCE_COUNSELOR: toneInstruction = "Act as GUIDANCE COUNSELOR. Focus on emotional support, future planning, aptitude, and personal growth."; break;

    // --- Sports/Misc ---
    case AnalysisStyle.SPORTS_AGENT: toneInstruction = "Act as SPORTS AGENT. Focus on talent value, contract terms, endorsement potential, and player welfare."; break;
    case AnalysisStyle.HEAD_COACH: toneInstruction = "Act as HEAD COACH. Focus on strategy, team dynamics, discipline, play-calling, and winning."; break;
    case AnalysisStyle.VETERAN_PILOT: toneInstruction = "Act as VETERAN PILOT. Focus on checklists, safety protocols, altitude, navigation, and calm under pressure."; break;
    case AnalysisStyle.MILITARY_COMMANDER: toneInstruction = "Act as MILITARY COMMANDER. Focus on objectives, chain of command, tactical advantage, and mission success."; break;
    case AnalysisStyle.PRIVATE_INVESTIGATOR: toneInstruction = "Act as PRIVATE INVESTIGATOR. Focus on surveillance, leads, background checks, and uncovering the truth."; break;

    // --- Influence & Dark Arts ---
    case AnalysisStyle.PERSUASION_MASTER:
      toneInstruction = "Act as MASTER PERSUADER / NLP EXPERT. Focus on detected 'Dark Arts' techniques: Pacing and Leading, Anchoring, Framing, Mirroring, and Presuppositions. Analyze HOW the subject is hacking the user's perception.";
      break;
    case AnalysisStyle.HYPNOTIC_INFLUENCE:
      toneInstruction = "Act as ERICKSONIAN HYPNOTIST. Focus on the MILTON MODEL. Detect: Embedded Commands, Double Binds ('illusion of choice'), Ambiguity, Metaphorical shifts, and Trance Induction language.";
      break;

    // --- The Psyche Suite ---
    case AnalysisStyle.SHADOW_WORKER: toneInstruction = "Act as JUNGIAN ANALYST. Focus on the SHADOW SELF. Detect: Projection, Repression, Displacement, and unintegrated desire."; break;
    case AnalysisStyle.CULT_DEPROGRAMMER: toneInstruction = "Act as CULT DEPROGRAMMER. Focus on the BITE MODEL (Behavior, Information, Thought, Emotional control). Detect indoctrination attempts."; break;
    case AnalysisStyle.MEMETIC_SCANNER: toneInstruction = "Act as MEMETICOLOGIST. Focus on THOUGHT VIRUSES. Detect: Thought-Terminating Clichés, radicalization pathways, and viral ideas bypassing logic."; break;
    case AnalysisStyle.REALITY_DISTORTION: toneInstruction = "Act as REALITY AUDITOR. Focus on GASLIGHTING. Detect: History rewriting, minimization, denial of objective facts, and sanity erosion."; break;
    case AnalysisStyle.MACHIAVELLIAN_STRATEGIST: toneInstruction = "Act as MACHIAVELLIAN STRATEGIST. Focus on the 48 LAWS OF POWER. Detect: Concealed intentions, playing the victim, and calculated leveraging."; break;

    // --- Nuance & Subtext ---
    case AnalysisStyle.MICRO_AGGRESSION_RADAR: toneInstruction = "Act as DEI LINGUIST. Focus on MICRO-AGGRESSIONS. Detect: Veiled hostility, 'othering', backhanded compliments, and subtle bias."; break;
    case AnalysisStyle.PASSIVE_AGGRESSIVE_DECODER: toneInstruction = "Act as CONFLICT MEDIATOR. Focus on PASSIVE-AGGRESSION. Detect: Indirect anger, plausibly deniable insults, and the silent treatment."; break;
    case AnalysisStyle.POWER_DYNAMIC_ANALYST: toneInstruction = "Act as POWER DYNAMICS EXPERT. Focus on HIERARCHY. Detect: Dominance moves, submission, status signaling, and frame control."; break;
    case AnalysisStyle.SARCASM_DETECTOR: toneInstruction = "Act as SARCASM DETECTOR. Focus on TONE DISCREPANCY. Detect: Irony, satire, and words that mean the opposite of their literal definition."; break;

    case AnalysisStyle.OBJECTIVE:
    default:
      toneInstruction = "Maintain a BALANCED and OBJECTIVE tone. Be clinical and factual.";
      break;
  }

  const systemInstruction = `You are an expert relationship analyst. Analyze the conversation (text or image) to infer intentions, sentiment, and providing strategic advice.

      **ANALYSIS STYLE:** ${toneInstruction}
      ${historicalContext}
      
      **Tasks:**
      1. Analyze intentions and sentiment.
      2. **Radar Metrics:** Evaluate: Trust, Respect, Communication, Safety, Empathy (0-100).
      3. **Gottman Deep-Scan:** Screen for the "Four Horsemen" and other red flags.
      4. **Operation Deep Mind (Dark Triad & Narcissist Radar):** 
         - Score Machiavellianism, Narcissism, Psychopathy.
         - **Identify Cycle Phase:** Is this 'Love Bombing' (Idealization), 'Devaluation' (Insults/Neglect), 'Discard', or 'Hoovering'?
      5. **Operation Oracle (Predictive Intelligence):** 
         - **Relationship Credit Score:** Assign a FICO-style score (300-850).
         - **Breakup Probabilometer:** Calculate probability (0-100%) that this ends within 30 days based on toxicity/detachment markers.
      6. **Hidden Meaning Decoder:** Translate their passive-aggressive or manipulative text into PLAIN ENGLISH. What do they *actually* mean?
      7. **Biometric Truth Lens (If Video):** Analyze pulse, micro-expressions, deception.
      8. **Strategic Responses:** Draft 3 responses.
      9. **BIZARRE MECHANISM SCANNER (Scan for these eccentric phenomena and return matches):**
         - Syndromes: Cotard's, Capgras, Fregoli, Paris Syndrome, Stendhal Syndrome, Munchausen, Othello Syndrome, Alice in Wonderland Syndrome, Diogenes Syndrome, Ekbom's.
         - Effects: Mere Exposure, Pratfall, Streisand, Ben Franklin, Dunning-Kruger, Barnum, Mandela, Placebo/Nocebo, Bystander, Spotlight.
         - Biases: Negativity Bias, Sunk Cost, Confirmation, Anchoring, Self-Serving, Hindsight, Availability, Fundamental Attribution Error, Optimism Bias, Status Quo Bias.
         - Paradoxes: Abilene, Bootstrap, Hedonic Treadmill, Paradox of Choice, Tolerance Paradox.
         - Delusions: Erotomania, Grandeur, Persecution, Reference, Control, Guilt, Nihilistic, Somatic, Thought Broadcasting, Thought Insertion.

      10. **NUANCE & SUBTEXT SCANNER:**
          - Scan for **Micro-Aggressions** (veiled insults).
          - Scan for **Passive-Aggression** (e.g. "Per my last email", "Fine.", periods in texts).
          - Scan for **Sarcasm** (tone mismatch).
          - Scan for **Power Moves** (dominance signaling).
          - Return these in the \`nuance_metrics\` array with a translation of what they *actually* mean.
         
      Input might be a screenshot. Rely on visual text extraction if so.
    `;

  const parts: any[] = [];

  // Sanitize input to remove noise (timestamps, "You sent", etc)
  const cleanedText = DataSanitizer.cleanConversationText(conversationText);
  const maxLength = 8000;
  const trimmedText = cleanedText.length > maxLength ? cleanedText.slice(-maxLength) : cleanedText;

  if (trimmedText) {
    if (!DataSanitizer.isValidForAnalysis(trimmedText) && !imageData) {
      throw new Error("The conversation text is too short after cleaning.");
    }
    parts.push({ text: `Relationship Context: "${relationshipType}"\n\nConversation Text:\n${trimmedText}` });
  } else if (!imageData) {
    throw new Error("The conversation text provided is not valid or too short after cleaning.");
  }

  if (imageData) {
    const base64Data = imageData.split(',')[1] || imageData;
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: base64Data
      }
    });
    parts.push({ text: `Analyze this screenshot in the context of a ${relationshipType} relationship.` });
  }

  try {
    const aiInstance = getAI();
    const response = await aiInstance.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.5,
      },
    });

    const jsonText = response.text || "{}";
    const parsedResult = JSON.parse(jsonText);
    return normalizeAnalysisResult(parsedResult);

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
      if (error.message.includes('SAFETY')) throw new Error("Analysis failed due to safety policies.");
      if (error.message.includes('429')) throw new Error("Service busy. Please try again.");
    }
    throw new Error("Failed to get analysis.");
  }
};

const normalizeAnalysisResult = (raw: Partial<AnalysisResultData>): AnalysisResultData => {
  return {
    summary: raw.summary ?? "No summary available.",
    sentiment: raw.sentiment ?? "Neutral",
    sentiment_score: typeof raw.sentiment_score === "number" ? raw.sentiment_score : 0,
    intentions: Array.isArray(raw.intentions) ? raw.intentions : [],
    grounding_chunks: Array.isArray(raw.grounding_chunks) ? raw.grounding_chunks : [],
    radar_metrics: Array.isArray(raw.radar_metrics) ? raw.radar_metrics : [],
    suggested_responses: Array.isArray(raw.suggested_responses) ? raw.suggested_responses : [],
    psychological_profile: Array.isArray(raw.psychological_profile) ? raw.psychological_profile : [],
    biometric_profile: raw.biometric_profile,
    dark_triad: raw.dark_triad,
    relationship_credit_score: raw.relationship_credit_score,
    hidden_meaning: raw.hidden_meaning,
    narcissism_phase: raw.narcissism_phase,
    breakup_probability: raw.breakup_probability,
    user_profile: raw.user_profile,
    puppet_master: raw.puppet_master,
    veritas_lens: raw.veritas_lens,
    cognitive_governor: raw.cognitive_governor,
    hive_mind: raw.hive_mind,
    siren_song: raw.siren_song,
    redline: raw.redline,
    subliminal_primes: raw.subliminal_primes,
    influence_metrics: Array.isArray(raw.influence_metrics) ? raw.influence_metrics : [],
    psyche_analysis: raw.psyche_analysis,
    nuance_metrics: Array.isArray(raw.nuance_metrics) ? raw.nuance_metrics : [],
  };
};

// Operation Oracle: Wargame Simulator
export const simulateReply = async (
  history: { role: 'user' | 'simulator', text: string }[],
  profile: AnalysisResultData
): Promise<string> => {
  const systemInstruction = `You are a ROLEPLAY SIMULATOR. You are playing the role of the subject described in this profile.
    
    **PROFILE:**
    - Dark Triad Machiavellianism: ${profile.dark_triad?.machiavellianism || 50}/100
    - Narcissism: ${profile.dark_triad?.narcissism || 50}/100
    - Psychopathy: ${profile.dark_triad?.psychopathy || 50}/100
    - Current Tone/Phase: ${profile.narcissism_phase || 'Neutral'}
    - Relationship Credit Score: ${profile.relationship_credit_score || 500}

    **INSTRUCTION:**
    Reply to the user's last message AS THE SUBJECT. 
    - Use their psychological patterns (Gaslighting, Defensiveness, etc. if high scores).
    - If Narcissism is high, be entitled or dismissive.
    - If Psychopathy is high, be callous.
    - If Love Bombing, be excessively sweet.
    - Keep responses short and realistic (text message style).
    - Do NOT break character.
    `;

  const chatHistory = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  try {
    const aiInstance = getAI();
    const response = await aiInstance.models.generateContent({
      model: "gemini-1.5-flash",
      contents: chatHistory,
      config: {
        systemInstruction,
        temperature: 0.9, // High creativity/variability for realistic chaos
        maxOutputTokens: 100,
      }
    });
    return response.text || "...";
  } catch (e) {
    console.error("Simulation failed:", e);
    return "I don't even want to talk to you right now. (Simulation Error)";
  }
};
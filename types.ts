export enum RelationshipType {
  // Personal Relationships
  FRIEND = 'Friend',
  CLOSE_FRIEND = 'Close Friend / Best Friend',
  CASUAL_FRIEND = 'Casual Friend / Acquaintance',
  ROMANTIC_INTEREST = 'Romantic Interest / Partner',
  SPOUSE = 'Spouse / Life Partner',
  EX_PARTNER = 'Former Partner / Ex',
  DATING = 'Dating / Early Relationship',
  LONG_TERM_PARTNER = 'Long-Term Partner',

  // Family Relationships
  FAMILY_MEMBER = 'Family Member',
  PARENT = 'Parent',
  CHILD = 'Child / Offspring',
  SIBLING = 'Sibling',
  EXTENDED_FAMILY = 'Extended Family',
  IN_LAW = 'In-Law',

  // Professional Relationships
  COWORKER = 'Coworker / Professional Contact',
  BOSS = 'Supervisor / Manager / Boss',
  SUBORDINATE = 'Subordinate / Direct Report',
  COLLEAGUE = 'Colleague / Peer',
  CLIENT = 'Client / Customer',
  BUSINESS_PARTNER = 'Business Partner',
  MENTOR = 'Mentor',
  MENTEE = 'Mentee / Protégé',

  // Educational Relationships
  TEACHER = 'Teacher / Professor',
  STUDENT = 'Student',
  CLASSMATE = 'Classmate',

  // Therapeutic/Medical Relationships
  THERAPIST = 'Therapist / Counselor',
  DOCTOR = 'Doctor / Medical Professional',
  PATIENT = 'Patient',

  // Social/Community Relationships
  NEIGHBOR = 'Neighbor',
  COMMUNITY_MEMBER = 'Community Member',
  ONLINE_CONTACT = 'Online Contact / Social Media',

  // Other Categories
  NEW_ACQUAINTANCE = 'New Acquaintance',
  STRANGER = 'Stranger / Unknown',
  OTHER = 'Other',
}

export enum AnalysisStyle {
  OBJECTIVE = 'Objective',
  BRUTALLY_HONEST = 'Brutally Honest',
  EMPATHETIC = 'Empathetic',
  TRUTH_SERUM = 'Truth Serum (Unfiltered)',
  CLINICAL = 'Clinical / Medical Grade',
  FORENSIC = 'Forensic / Investigative',
  STRATEGIC = 'Strategic / Tactical',
  THERAPEUTIC = 'Therapeutic / Healing-Focused',
  MILITARY = 'Military-Grade Precision',
  DIPLOMATIC = 'Diplomatic / Negotiation-Focused',
  PSYCHOLOGICAL = 'Deep Psychological Analysis',
  BEHAVIORAL = 'Behavioral Science Analysis',
  NEUROSCIENTIFIC = 'Neuroscientific / Brain-Based',
  SOCIOLOGICAL = 'Sociological / Cultural Context',
  LINGUISTIC = 'Linguistic / Communication Analysis',

  // Industry Pro Modes
  CORPORATE_HR = 'Corporate HR / Compliance',
  LEGAL_COUNSEL = 'Legal Counsel / Liability',
  CRISIS_MANAGER = 'Crisis Management / PR',
  SALES_NEGOTIATOR = 'Sales / Deal Closer',
  EXECUTIVE_LEADER = 'Executive / CEO Perspective',
  POLITICAL_STRATEGIST = 'Political Strategist / Optics',
  VENTURE_CAPITALIST = 'VC / Investor / ROI',

  // Medical
  MEDICAL_DOCTOR = 'Medical Doctor / Physician',
  NURSE_PRACTITIONER = 'Nurse Practitioner / Care',
  PHARMACIST = 'Pharmacist / Drug Intearctions',
  DENTIST = 'Dentist / Oral Health',
  PSYCHIATRIST = 'Psychiatrist / Mental Health',

  // Legal/Gov
  CRIMINAL_LAWYER = 'Criminal Lawyer / Defense',
  CIVIL_LITIGATOR = 'Civil Litigator / Lawsuits',
  JUDGE = 'Judge / Impartial Ruling',
  DIPLOMAT_OFFICIAL = 'Diplomat / Statecraft',
  INTELLIGENCE_OFFICER = 'Intelligence Officer / Spy Craft',

  // Tech
  SOFTWARE_ENGINEER = 'Software Engineer / Systems Thinking',
  CYBER_SECURITY = 'Cyber Security / Threat Assessment',
  AI_RESEARCHER = 'AI Researcher / Neural Logic',
  DATA_SCIENTIST = 'Data Scientist / Statistical',
  PRODUCT_MANAGER = 'Product Manager / Feature Prioritization',

  // Finance
  INVESTMENT_BANKER = 'Investment Banker / M&A',
  FOREX_TRADER = 'Forex Trader / Market Volatility',
  INSURANCE_ADJUSTER = 'Insurance Adjuster / Risk Assessment',
  AUDITOR = 'Auditor / Compliance Check',
  TAX_ACCOUNTANT = 'Tax Accountant / Deductions',

  // Real Estate
  REAL_ESTATE_AGENT = 'Real Estate Agent / Market Value',
  PROPERTY_MANAGER = 'Property Manager / Tenant Relations',
  COMMERCIAL_BROKER = 'Commercial Broker / Leasing',
  ARCHITECT = 'Architect / Structural Design',
  INTERIOR_DESIGNER = 'Interior Designer / Aesthetic Flow',

  // Industrial
  CIVIL_ENGINEER = 'Civil Engineer / Infrastructure',
  CONSTRUCTION_MANAGER = 'Construction Manager / Build Site',
  MANUFACTURING_LEAD = 'Manufacturing Lead / Supply Chain',
  LOGISTICS_COORDINATOR = 'Logistics Coordinator / Routing',
  ENERGY_CONSULTANT = 'Energy Consultant / Efficiency',

  // Creative
  FILM_DIRECTOR = 'Film Director / Visual Storytelling',
  MUSIC_PRODUCER = 'Music Producer / Audio Engineering',
  COPYWRITER = 'Copywriter / Persuasive Text',
  FASHION_DESIGNER = 'Fashion Designer / Trend Forecasting',
  ART_CURATOR = 'Art Curator / Cultural Value',

  // Service
  HOTEL_MANAGER = 'Hotel Manager / Hospitality',
  RESTAURATEUR = 'Restaurateur / Dining Experience',
  CHEF = 'Chef / Culinary Execution',
  EVENT_PLANNER = 'Event Planner / Logistics',
  TRAVEL_AGENT = 'Travel Agent / Itinerary',

  // Education
  UNIVERSITY_PROFESSOR = 'University Professor / Academic',
  ACADEMIC_RESEARCHER = 'Academic Researcher / Peer Reviewed',
  SCHOOL_PRINCIPAL = 'School Principal / Administration',
  ADMISSIONS_OFFICER = 'Admissions Officer / Selection',
  GUIDANCE_COUNSELOR = 'Guidance Counselor / Student Support',

  // Sports/Misc
  SPORTS_AGENT = 'Sports Agent / Contract Negotiation',
  HEAD_COACH = 'Head Coach / Team Strategy',
  VETERAN_PILOT = 'Pilot / Aviation Safety',
  MILITARY_COMMANDER = 'Military Commander / Battlefield Tactics',
  PRIVATE_INVESTIGATOR = 'Private Investigator / Surveillance',

  // Influence & Dark Arts
  PERSUASION_MASTER = 'Master Persuader / NLP',
  HYPNOTIC_INFLUENCE = 'Hypnotic / Subconscious',

  // The Psyche Suite (Bizarre & Deep)
  SHADOW_WORKER = 'Shadow Worker / Jungian',
  CULT_DEPROGRAMMER = 'Cult Deprogrammer / BITE Model',
  MEMETIC_SCANNER = 'Memetic Scanner / Thought Viruses',
  REALITY_DISTORTION = 'Reality Distortion / Gaslight Detector',
  MACHIAVELLIAN_STRATEGIST = 'Machiavellian / 48 Laws',
}

export type Sentiment = 'Positive' | 'Negative' | 'Neutral';

export interface Intention {
  intention: string;
  confidence: number;
  explanation: string;
  supporting_quote: string;
}

export interface PsycheMechanism {
  name: string; // e.g. "Cotard's Delusion", "Mere Exposure Effect"
  description: string;
  probability: number; // 0-100
  category: 'Syndrome' | 'Effect' | 'Bias' | 'Paradox' | 'Delusion';
}

export interface InfluenceMetric {
  technique: string;
  confidence: number; // 0-100
  example: string;
  category: 'NLP' | 'Hypnosis' | 'Negotiation' | 'Dark Social';
}

export interface NuanceMetric {
  type: 'Micro-Aggression' | 'Passive-Aggressive' | 'Sarcasm' | 'Power-Move';
  severity: number; // 0-100
  text_segment: string;
  implication: string; // The "Translated Meaning"
}

export interface ScaleMetric {
  metric: string;
  score: number; // 0-100
  reasoning: string;
}

export interface SuggestedResponse {
  type: 'De-escalate' | 'Set Boundaries' | 'Test the Waters' | 'Direct' | 'Empathetic' | 'Assertive' | 'Strategic' | 'Therapeutic' | 'Diplomatic' | 'Firm' | 'Conciliatory' | 'Investigative';
  text: string;
  reasoning: string;
  effectiveness_score?: number; // 0-100 predicted effectiveness
  risk_level?: 'Low' | 'Medium' | 'High';
}

export interface AnalysisResultData {
  summary: string;
  sentiment: Sentiment;
  sentiment_score: number;
  intentions: Intention[];
  grounding_chunks: GroundingChunk[];
  radar_metrics: ScaleMetric[];
  suggested_responses: SuggestedResponse[];
  psychological_profile: PsychologicalMetric[];
  biometric_profile?: BiometricProfile;
  dark_triad?: DarkTriadScore;
  relationship_credit_score?: number; // New: Operation Oracle (300-850)
  hidden_meaning?: string; // New: Hidden Meaning Decoder (Subtext)
  narcissism_phase?: 'Love Bombing' | 'Devaluation' | 'Discard' | 'Hoovering' | 'None'; // New: Narcissist Radar
  breakup_probability?: {
    score: number; // 0-100% chance of breakup in 30 days
    reason: string;
    prediction: string;
  };
  user_profile?: {
    vulnerabilities: {
      name: string;
      score: number;
      description: string;
    }[];
    resilience_score: number;
    blind_spot: string;
  };
  puppet_master?: {
    strategies: {
      outcome: string;
      script: string;
      psychology: string;
    }[];
  };
  veritas_lens?: {
    deception_score: number;
    markers: { text_segment: string; analysis: string; }[];
    conclusion: string;
  };
  cognitive_governor?: {
    risk_score: number;
    warning: string;
    improvement: string;
  };
  hive_mind?: {
    archetype: string;
    match_percentage: number;
    description: string;
    famous_examples: string[];
  };
  siren_song?: {
    idealization_role: string;
    hook_mechanism: string;
    vulnerability_targeted: string;
  };
  redline?: {
    triggers: { phrase: string; estimated_heart_rate_spike: number; emotional_reaction: string; }[];
  };
  subliminal_primes?: {
    anchors_detected: string[];
    implied_command: string;
    conditioning_level: number;
  };
  influence_metrics?: InfluenceMetric[];
  psyche_analysis?: {
    mechanisms: PsycheMechanism[]; // The 50 Bizarre Mechanisms
    shadow_archetype?: string;
    cult_risk_score?: number; // 0-100
    reality_integrity?: number; // 0-100 (Gaslight reverse score)
  };
  nuance_metrics?: NuanceMetric[];
}

export interface BiometricProfile {
  pulse_estimate: string;
  tension_level: number;
  micro_expressions: string[];
  eye_tracking: string;
  deception_probability: number;
  clinical_observation: string;
}

export interface DarkTriadScore {
  machiavellianism: number; // 0-100
  narcissism: number; // 0-100
  psychopathy: number; // 0-100
  explanation: string;
}

export interface PsychologicalMetric {
  tag: 'Criticism' | 'Contempt' | 'Defensiveness' | 'Stonewalling' | 'Gaslighting' | 'Love Bombing' | 'Stable' | 'Projection' | 'Triangulation' | 'Silent Treatment' | 'Future Faking' | 'Breadcrumbing' | 'Hoovering' | 'Devaluation' | 'Idealization' | 'Discard' | 'Smear Campaign' | 'Trauma Bonding' | 'Cognitive Dissonance' | 'Emotional Abuse' | 'Verbal Abuse' | 'Coercive Control' | 'Isolation' | 'Financial Control' | 'Manipulation';
  score: number; // 0-100 intensity
  present: boolean;
  example: string;
  severity?: 'Mild' | 'Moderate' | 'Severe' | 'Critical';
  clinical_notes?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AnalysisSession {
  id: string;
  relationshipType: RelationshipType;
  conversationText: string;
  analysisResult: AnalysisResultData;
  timestamp: Date;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  notes: string;
  createdAt: Date;
  sessionIds: string[];
  tags: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}
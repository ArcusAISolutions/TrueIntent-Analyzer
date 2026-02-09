
import { RelationshipType } from './types';

export const RELATIONSHIP_OPTIONS: { value: RelationshipType; label: string }[] = [
  // Personal Relationships
  { value: RelationshipType.FRIEND, label: 'Friend' },
  { value: RelationshipType.CLOSE_FRIEND, label: 'Close Friend / Best Friend' },
  { value: RelationshipType.CASUAL_FRIEND, label: 'Casual Friend / Acquaintance' },
  { value: RelationshipType.ROMANTIC_INTEREST, label: 'Romantic Interest / Partner' },
  { value: RelationshipType.DATING, label: 'Dating / Early Relationship' },
  { value: RelationshipType.LONG_TERM_PARTNER, label: 'Long-Term Partner' },
  { value: RelationshipType.SPOUSE, label: 'Spouse / Life Partner' },
  { value: RelationshipType.EX_PARTNER, label: 'Former Partner / Ex' },

  // Family Relationships
  { value: RelationshipType.FAMILY_MEMBER, label: 'Family Member' },
  { value: RelationshipType.PARENT, label: 'Parent' },
  { value: RelationshipType.CHILD, label: 'Child / Offspring' },
  { value: RelationshipType.SIBLING, label: 'Sibling' },
  { value: RelationshipType.EXTENDED_FAMILY, label: 'Extended Family' },
  { value: RelationshipType.IN_LAW, label: 'In-Law' },

  // Professional Relationships
  { value: RelationshipType.COWORKER, label: 'Coworker / Professional Contact' },
  { value: RelationshipType.COLLEAGUE, label: 'Colleague / Peer' },
  { value: RelationshipType.BOSS, label: 'Supervisor / Manager / Boss' },
  { value: RelationshipType.SUBORDINATE, label: 'Subordinate / Direct Report' },
  { value: RelationshipType.CLIENT, label: 'Client / Customer' },
  { value: RelationshipType.BUSINESS_PARTNER, label: 'Business Partner' },
  { value: RelationshipType.MENTOR, label: 'Mentor' },
  { value: RelationshipType.MENTEE, label: 'Mentee / Protégé' },

  // Educational Relationships
  { value: RelationshipType.TEACHER, label: 'Teacher / Professor' },
  { value: RelationshipType.STUDENT, label: 'Student' },
  { value: RelationshipType.CLASSMATE, label: 'Classmate' },

  // Therapeutic/Medical Relationships
  { value: RelationshipType.THERAPIST, label: 'Therapist / Counselor' },
  { value: RelationshipType.DOCTOR, label: 'Doctor / Medical Professional' },
  { value: RelationshipType.PATIENT, label: 'Patient' },

  // Social/Community Relationships
  { value: RelationshipType.NEIGHBOR, label: 'Neighbor' },
  { value: RelationshipType.COMMUNITY_MEMBER, label: 'Community Member' },
  { value: RelationshipType.ONLINE_CONTACT, label: 'Online Contact / Social Media' },

  // Other Categories
  { value: RelationshipType.NEW_ACQUAINTANCE, label: 'New Acquaintance' },
  { value: RelationshipType.STRANGER, label: 'Stranger / Unknown' },
  { value: RelationshipType.OTHER, label: 'Other' },
];


import { RelationshipType } from './types';

export const RELATIONSHIP_OPTIONS: { value: RelationshipType; label: string }[] = [
  { value: RelationshipType.FRIEND, label: 'Friend' },
  { value: RelationshipType.COWORKER, label: 'Coworker / Professional Contact' },
  { value: RelationshipType.FAMILY_MEMBER, label: 'Family Member' },
  { value: RelationshipType.ROMANTIC_INTEREST, label: 'Romantic Interest / Partner' },
  { value: RelationshipType.NEW_ACQUAINTANCE, label: 'New Acquaintance' },
  { value: RelationshipType.OTHER, label: 'Other' },
];

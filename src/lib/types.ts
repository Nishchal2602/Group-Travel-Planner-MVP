/**
 * Core TypeScript models for Trip Planner MVP
 */

export interface Preference {
  id: string;
  name: string;
  category: string;
}

export interface Participant {
  id: string;
  name: string;
  budget: number;
  preferences: string[]; // max length 3
  votes: string[];
  joinedAt: string; // ISO timestamp
}

export interface ItineraryDay {
  id: string;
  dateISO: string; // ISO date string
  items: ItineraryItem[];
}

export interface ItineraryItem {
  id: string;
  title: string;
  time?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paidBy?: string | 'group';
  splitMethod?: 'equal' | 'by-person';
  participants?: string[]; // participant IDs included in this expense
  createdAt: number;
}

export interface Trip {
  id: string; // UUID
  name: string;
  destination: string; // destination location
  startDate: string; // ISO string
  endDate: string; // ISO string
  participants: Participant[];
  preferencesPool: Record<string, number>; // preference -> vote count
  itinerary?: ItineraryDay[]; // optional
  expenses?: Expense[]; // optional
  finalized?: boolean; // optional
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

// Utility types for forms and API
export type CreateTripInput = Omit<Trip, 'id' | 'createdAt' | 'updatedAt' | 'participants' | 'preferencesPool' | 'itinerary' | 'expenses' | 'finalized'>;

export type CreateParticipantInput = Omit<Participant, 'id' | 'joinedAt' | 'votes'>;

export type UpdateTripInput = Partial<Pick<Trip, 'name' | 'startDate' | 'endDate'>>;

export type UpdateParticipantInput = Partial<Pick<Participant, 'name' | 'budget' | 'preferences'>>;

// Validation constraints
export const VALIDATION_RULES = {
  PARTICIPANT_PREFERENCES_MAX: 3,
  TRIP_NAME_MIN_LENGTH: 3,
  TRIP_NAME_MAX_LENGTH: 100,
  PARTICIPANT_NAME_MIN_LENGTH: 2,
  PARTICIPANT_NAME_MAX_LENGTH: 50,
  MIN_BUDGET: 0,
  MAX_BUDGET: 1000000,
} as const;

// Enums for common values
export enum TripStatus {
  PLANNING = 'planning',
  VOTING = 'voting',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
}

export enum PreferenceCategory {
  ACTIVITY = 'activity',
  ACCOMMODATION = 'accommodation',
  FOOD = 'food',
  TRANSPORT = 'transport',
  BUDGET = 'budget',
}

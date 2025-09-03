import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { Trip, Participant, ItineraryDay, ItineraryItem, Expense } from './types';

interface TripStore {
  trips: Record<string, Trip>;
  _hydrated: boolean;
  
  // Core methods
  getTrip: (id: string) => Trip | undefined;
  upsertTrip: (trip: Trip) => void;
  addParticipant: (tripId: string, participant: Participant) => void;
  
  // Utility methods
  getAllTrips: () => Trip[];
  removeTrip: (id: string) => void;
  updateParticipant: (tripId: string, participantId: string, updates: Partial<Participant>) => void;
  
  // Itinerary methods
  addItineraryDay: (tripId: string, dateISO: string) => void;
  removeItineraryDay: (tripId: string, dayId: string) => void;
  addItineraryItem: (tripId: string, dayId: string, item: Omit<ItineraryItem, 'id'>) => void;
  removeItineraryItem: (tripId: string, dayId: string, itemId: string) => void;
  updateItineraryItem: (tripId: string, dayId: string, itemId: string, updates: Partial<ItineraryItem>) => void;
  
  // Expense methods
  addExpense: (tripId: string, expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  removeExpense: (tripId: string, expenseId: string) => void;
  updateExpense: (tripId: string, expenseId: string, updates: Partial<Expense>) => void;
  
  // Internal methods
  _saveToLocalStorage: () => void;
  _loadFromLocalStorage: () => void;
  _updatePreferencesPool: (trip: Trip) => Trip;
  _setHydrated: () => void;
}

const STORAGE_KEY = 'trip-planner-db';

// Helper function to calculate preferences pool from participants
const calculatePreferencesPool = (participants: Participant[]): Record<string, number> => {
  const pool: Record<string, number> = {};
  
  participants.forEach(participant => {
    participant.preferences.forEach(preference => {
      pool[preference] = (pool[preference] || 0) + 1;
    });
  });
  
  return pool;
};

// Helper function to load data from localStorage
const loadFromStorage = (): Record<string, Trip> => {
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Failed to load trips from localStorage:', error);
    return {};
  }
};

// Helper function to save data to localStorage
const saveToStorage = (trips: Record<string, Trip>) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (error) {
    console.error('Failed to save trips to localStorage:', error);
  }
};

export const useTripStore = create<TripStore>((set, get) => ({
  trips: {},
  _hydrated: false,

  getTrip: (id: string) => {
    return get().trips[id];
  },

  upsertTrip: (trip: Trip) => {
    set((state) => {
      const updatedTrip = {
        ...trip,
        updatedAt: new Date().toISOString(),
        preferencesPool: calculatePreferencesPool(trip.participants),
      };
      
      const newTrips = {
        ...state.trips,
        [trip.id]: updatedTrip,
      };
      
      saveToStorage(newTrips);
      
      return { trips: newTrips };
    });
  },

  addParticipant: (tripId: string, participant: Participant) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip) {
        console.error(`Trip with id ${tripId} not found`);
        return state;
      }

      const participantWithId = {
        ...participant,
        id: participant.id || nanoid(),
        joinedAt: participant.joinedAt || new Date().toISOString(),
      };

      const updatedParticipants = [...trip.participants, participantWithId];
      const updatedTrip = {
        ...trip,
        participants: updatedParticipants,
        preferencesPool: calculatePreferencesPool(updatedParticipants),
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);

      return { trips: newTrips };
    });
  },

  getAllTrips: () => {
    return Object.values(get().trips);
  },

  removeTrip: (id: string) => {
    set((state) => {
      const { [id]: removed, ...remainingTrips } = state.trips;
      saveToStorage(remainingTrips);
      return { trips: remainingTrips };
    });
  },

  updateParticipant: (tripId: string, participantId: string, updates: Partial<Participant>) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip) return state;

      const updatedParticipants = trip.participants.map(p => 
        p.id === participantId 
          ? { ...p, ...updates }
          : p
      );

      const updatedTrip = {
        ...trip,
        participants: updatedParticipants,
        preferencesPool: calculatePreferencesPool(updatedParticipants),
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);

      return { trips: newTrips };
    });
  },

  _saveToLocalStorage: () => {
    saveToStorage(get().trips);
  },

  _loadFromLocalStorage: () => {
    set({ trips: loadFromStorage(), _hydrated: true });
  },

  _setHydrated: () => {
    set({ _hydrated: true });
  },

  _updatePreferencesPool: (trip: Trip) => {
    return {
      ...trip,
      preferencesPool: calculatePreferencesPool(trip.participants),
      updatedAt: new Date().toISOString(),
    };
  },

  addItineraryDay: (tripId: string, dateISO: string) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip) return state;

      const newDay: ItineraryDay = {
        id: nanoid(),
        dateISO,
        items: [],
      };

      const updatedTrip = {
        ...trip,
        itinerary: [...(trip.itinerary || []), newDay],
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  removeItineraryDay: (tripId: string, dayId: string) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.itinerary) return state;

      const updatedTrip = {
        ...trip,
        itinerary: trip.itinerary.filter(day => day.id !== dayId),
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  addItineraryItem: (tripId: string, dayId: string, item: Omit<ItineraryItem, 'id'>) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.itinerary) return state;

      const newItem: ItineraryItem = {
        ...item,
        id: nanoid(),
      };

      const updatedItinerary = trip.itinerary.map(day => 
        day.id === dayId 
          ? { ...day, items: [...day.items, newItem] }
          : day
      );

      const updatedTrip = {
        ...trip,
        itinerary: updatedItinerary,
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  removeItineraryItem: (tripId: string, dayId: string, itemId: string) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.itinerary) return state;

      const updatedItinerary = trip.itinerary.map(day => 
        day.id === dayId 
          ? { ...day, items: day.items.filter(item => item.id !== itemId) }
          : day
      );

      const updatedTrip = {
        ...trip,
        itinerary: updatedItinerary,
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  updateItineraryItem: (tripId: string, dayId: string, itemId: string, updates: Partial<ItineraryItem>) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.itinerary) return state;

      const updatedItinerary = trip.itinerary.map(day => 
        day.id === dayId 
          ? {
              ...day, 
              items: day.items.map(item => 
                item.id === itemId 
                  ? { ...item, ...updates }
                  : item
              )
            }
          : day
      );

      const updatedTrip = {
        ...trip,
        itinerary: updatedItinerary,
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  addExpense: (tripId: string, expense: Omit<Expense, 'id' | 'createdAt'>) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip) return state;

      const newExpense: Expense = {
        ...expense,
        id: nanoid(),
        createdAt: Date.now(),
      };

      const updatedTrip = {
        ...trip,
        expenses: [...(trip.expenses || []), newExpense],
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  removeExpense: (tripId: string, expenseId: string) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.expenses) return state;

      const updatedTrip = {
        ...trip,
        expenses: trip.expenses.filter(expense => expense.id !== expenseId),
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },

  updateExpense: (tripId: string, expenseId: string, updates: Partial<Expense>) => {
    set((state) => {
      const trip = state.trips[tripId];
      if (!trip || !trip.expenses) return state;

      const updatedExpenses = trip.expenses.map(expense => 
        expense.id === expenseId 
          ? { ...expense, ...updates }
          : expense
      );

      const updatedTrip = {
        ...trip,
        expenses: updatedExpenses,
        updatedAt: new Date().toISOString(),
      };

      const newTrips = {
        ...state.trips,
        [tripId]: updatedTrip,
      };

      saveToStorage(newTrips);
      return { trips: newTrips };
    });
  },
}));

// Initialize store with data from localStorage on client side after hydration
if (typeof window !== 'undefined') {
  // Delay loading until after initial render to prevent hydration mismatch
  setTimeout(() => {
    useTripStore.getState()._loadFromLocalStorage();
  }, 0);
}

// Export helper functions for external use
export { calculatePreferencesPool, loadFromStorage, saveToStorage };

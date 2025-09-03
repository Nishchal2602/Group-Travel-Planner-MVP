"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { nanoid } from "nanoid";
import { Calendar, Share2, Copy, Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useTripStore } from "@/lib/store";
import { Trip, Participant, ItineraryDay, Expense } from "@/lib/types";

const createTripSchema = z.object({
  name: z.string()
    .min(3, "Trip name must be at least 3 characters")
    .max(60, "Trip name must be less than 60 characters"),
  destination: z.string()
    .min(2, "Destination is required")
    .max(100, "Destination must be less than 100 characters"),
  startDate: z.string()
    .min(1, "Start date is required"),
  endDate: z.string()
    .min(1, "End date is required"),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: "End date must be after or equal to start date",
  path: ["endDate"],
});

type CreateTripForm = z.infer<typeof createTripSchema>;

export default function CreateTripPage() {
  const [createdTrip, setCreatedTrip] = useState<Trip | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { upsertTrip, addParticipant, addItineraryDay, addItineraryItem, addExpense } = useTripStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<CreateTripForm>({
    resolver: zodResolver(createTripSchema),
  });

  const onSubmit = async (data: CreateTripForm) => {
    try {
      const tripId = nanoid();
      const now = new Date().toISOString();
      
      const trip: Trip = {
        id: tripId,
        name: data.name,
        destination: data.destination,
        startDate: data.startDate,
        endDate: data.endDate,
        participants: [],
        preferencesPool: {},
        createdAt: now,
        updatedAt: now,
      };

      upsertTrip(trip);
      setCreatedTrip(trip);
      reset();
    } catch (error) {
      console.error("Failed to create trip:", error);
    }
  };

  const copyInviteLink = async () => {
    if (!createdTrip || !mounted) return;
    
    const link = `${window.location.origin}/join/${createdTrip.id}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const goToJoinPage = () => {
    if (!createdTrip) return;
    router.push(`/join/${createdTrip.id}`);
  };

  const seedDemoTrip = () => {
    const now = new Date().toISOString();
    const startDate = '2024-12-15';
    const endDate = '2024-12-20';
    
    // Create demo trip
    const demoTrip: Trip = {
      id: 'demo',
      name: 'Goa Demo',
      destination: 'Goa',
      startDate,
      endDate,
      participants: [],
      preferencesPool: {
        'Beach Activities': 4,
        'Food Tours': 3,
        'Nightlife': 2,
        'Water Sports': 3,
        'Cultural Sites': 2
      },
      itinerary: [],
      expenses: [],
      finalized: false,
      createdAt: now,
      updatedAt: now,
    };
    
    upsertTrip(demoTrip);
    
    // Add 4 participants
    const participants: Participant[] = [
      {
        id: 'p1',
        name: 'Alex Kumar',
        budget: 15000,
        preferences: ['Beach Activities', 'Food Tours', 'Water Sports'],
        votes: [],
        joinedAt: now
      },
      {
        id: 'p2', 
        name: 'Priya Sharma',
        budget: 12000,
        preferences: ['Cultural Sites', 'Food Tours', 'Beach Activities'],
        votes: [],
        joinedAt: now
      },
      {
        id: 'p3',
        name: 'Raj Patel',
        budget: 18000,
        preferences: ['Nightlife', 'Water Sports', 'Beach Activities'],
        votes: [],
        joinedAt: now
      },
      {
        id: 'p4',
        name: 'Maya Singh',
        budget: 14000,
        preferences: ['Food Tours', 'Cultural Sites', 'Beach Activities'],
        votes: [],
        joinedAt: now
      }
    ];
    
    participants.forEach(participant => {
      addParticipant('demo', participant);
    });
    
    // Add 2 itinerary days
    const day1: ItineraryDay = {
      id: 'd1',
      dateISO: '2024-12-16',
      items: []
    };
    
    const day2: ItineraryDay = {
      id: 'd2', 
      dateISO: '2024-12-17',
      items: []
    };
    
    addItineraryDay('demo', day1.dateISO);
    addItineraryDay('demo', day2.dateISO);
    
    // Add activities to days
    // Wait for days to be created, then add items
    setTimeout(() => {
      const updatedTrip = useTripStore.getState().getTrip('demo');
      if (updatedTrip?.itinerary) {
        const firstDay = updatedTrip.itinerary.find(d => d.dateISO === '2024-12-16');
        const secondDay = updatedTrip.itinerary.find(d => d.dateISO === '2024-12-17');
        
        if (firstDay) {
          addItineraryItem('demo', firstDay.id, {
            title: 'Beach Volleyball at Baga Beach',
            time: '10:00 AM',
            notes: 'Meet at the main entrance, bring sunscreen'
          });
          
          addItineraryItem('demo', firstDay.id, {
            title: 'Lunch at Fisherman\'s Wharf',
            time: '1:00 PM', 
            notes: 'Try the seafood platter'
          });
        }
        
        if (secondDay) {
          addItineraryItem('demo', secondDay.id, {
            title: 'Old Goa Churches Tour',
            time: '9:00 AM',
            notes: 'Visit Basilica of Bom Jesus and Se Cathedral'
          });
          
          addItineraryItem('demo', secondDay.id, {
            title: 'Sunset at Anjuna Beach',
            time: '6:00 PM',
            notes: 'Perfect spot for photos'
          });
        }
      }
    }, 100);
    
    // Add 3 expenses
    // Add expenses
    addExpense('demo', {
      title: 'Hotel Booking',
      amount: 8000,
      paidBy: 'p1',
      splitMethod: 'equal'
    });
    
    addExpense('demo', {
      title: 'Car Rental',
      amount: 3000,
      paidBy: 'p2',
      splitMethod: 'equal'
    });
    
    addExpense('demo', {
      title: 'Group Dinner',
      amount: 2400,
      paidBy: 'p3',
      splitMethod: 'equal'
    });
    
    // Navigate to demo dashboard
    router.push('/dashboard/demo');
  };

  if (createdTrip) {
    const inviteLink = mounted ? `${window.location.origin}/join/${createdTrip.id}` : `/join/${createdTrip.id}`;
    
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
          <div className="p-4 pb-20 lg:pb-8 space-y-6">
            {/* Header */}
            <div>
              <h1 className="mb-2" style={{ color: '#FAFAFA' }}>Trip Created Successfully!</h1>
              <p className="text-muted-foreground" style={{ color: '#A1A1A1' }}>Share this link to invite participants</p>
            </div>

            {/* Trip Summary */}
            {createdTrip && (
              <div 
                className="rounded-2xl p-6" 
                style={{ 
                  backgroundColor: '#0A0A0A', 
                  border: '1px solid #404040' 
                }}
              >
                <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Trip Created!</h2>
                
                <div className="space-y-4">
                  <div className="p-4 rounded-lg" style={{ backgroundColor: '#262626' }}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white">🏖️</span>
                      </div>
                      <div>
                        <h3 className="font-semibold" style={{ color: '#FAFAFA' }}>{createdTrip.name}</h3>
                        <p className="text-sm" style={{ color: '#A1A1A1' }}>
                          {mounted && createdTrip.startDate && createdTrip.endDate ? (
                            `${new Date(createdTrip.startDate).toLocaleDateString()} - ${new Date(createdTrip.endDate).toLocaleDateString()}`
                          ) : (
                            `${createdTrip.startDate} - ${createdTrip.endDate}`
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="secondary">Planning</Badge>
                      <Badge variant="outline">0 members</Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#262626' }}>
                      <span className="text-sm font-medium" style={{ color: '#FAFAFA' }}>Invite Link</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={copyInviteLink}
                        className="flex items-center gap-2"
                        style={{
                          backgroundColor: 'transparent',
                          borderColor: '#404040',
                          color: '#A1A1A1'
                        }}
                      >
                        {copySuccess ? (
                          <><Check className="w-3 h-3" />Copied!</>
                        ) : (
                          <><Copy className="w-3 h-3" />Copy</>
                        )}
                      </Button>
                    </div>
                    
                    <Button 
                      onClick={() => router.push(`/dashboard/${createdTrip.id}`)}
                      className="w-full py-3 rounded-xl font-medium"
                      style={{
                        backgroundColor: '#22c55e',
                        color: '#0A0A0A',
                        border: 'none'
                      }}
                    >
                      Go to Dashboard
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0A' }}>
      <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
        <div className="p-4 pb-20 lg:pb-8 space-y-6">
          {/* Header */}
          <div className="pt-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: '#FAFAFA' }}>Create New Trip</h1>
            <p className="text-lg" style={{ color: '#A1A1A1' }}>Set up your group adventure and invite friends</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Trip Details Card */}
            <div 
              className="rounded-2xl p-6" 
              style={{ 
                backgroundColor: '#0A0A0A', 
                border: '1px solid #404040' 
              }}
            >
              <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Trip Details</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>
                    Trip Name
                  </label>
                  <Input
                    placeholder="e.g. Summer Beach Vacation"
                    {...register("name")}
                    className={`bg-transparent text-white ${errors.name ? "border-red-500" : ""}`}
                    style={{ 
                      backgroundColor: 'transparent',
                      borderColor: errors.name ? '#ef4444' : '#404040',
                      color: '#A1A1A1'
                    }}
                  />
                  {errors.name && (
                    <p className="text-sm mt-1" style={{ color: '#ef4444' }}>{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>
                    Destination
                  </label>
                  <Input
                    placeholder="e.g. Goa, Paris, Tokyo"
                    {...register("destination")}
                    className={`bg-transparent text-white ${errors.destination ? "border-red-500" : ""}`}
                    style={{ 
                      backgroundColor: 'transparent',
                      borderColor: errors.destination ? '#ef4444' : '#404040',
                      color: '#A1A1A1'
                    }}
                  />
                  {errors.destination && (
                    <p className="text-sm mt-1" style={{ color: '#ef4444' }}>{errors.destination.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>
                      Start Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#FAFAFA' }} />
                      <Input
                        type="date"
                        placeholder="dd/mm/yyyy"
                        {...register("startDate")}
                        className={`pl-10 bg-transparent text-white ${errors.startDate ? "border-red-500" : ""}`}
                        style={{ 
                          backgroundColor: 'transparent',
                          borderColor: errors.startDate ? '#ef4444' : '#404040',
                          color: '#A1A1A1'
                        }}
                      />
                    </div>
                    {errors.startDate && (
                      <p className="text-sm mt-1" style={{ color: '#ef4444' }}>{errors.startDate.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>
                      End Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#FAFAFA' }} />
                      <Input
                        type="date"
                        placeholder="dd/mm/yyyy"
                        {...register("endDate")}
                        className={`pl-10 bg-transparent text-white ${errors.endDate ? "border-red-500" : ""}`}
                        style={{ 
                          backgroundColor: 'transparent',
                          borderColor: errors.endDate ? '#ef4444' : '#404040',
                          color: '#A1A1A1'
                        }}
                      />
                    </div>
                    {errors.endDate && (
                      <p className="text-sm mt-1" style={{ color: '#ef4444' }}>{errors.endDate.message}</p>
                    )}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full py-4 rounded-xl font-medium text-base"
                  disabled={!mounted || isSubmitting || !watch("name") || !watch("startDate") || !watch("endDate")}
                  style={{
                    backgroundColor: '#8B8B8B',
                    color: '#0A0A0A',
                    border: 'none'
                  }}
                >
                  {isSubmitting ? "Creating..." : "Create Trip"}
                </Button>
                
                {process.env.NODE_ENV !== 'production' && (
                  <Button 
                    type="button"
                    onClick={seedDemoTrip}
                    className="w-full py-3 rounded-xl font-medium text-base mt-4"
                    style={{
                      backgroundColor: '#22c55e',
                      color: '#0A0A0A',
                      border: 'none'
                    }}
                  >
                    🌱 Seed Demo Trip
                  </Button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { nanoid } from "nanoid";
import { User, DollarSign, Heart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useTripStore } from "@/lib/store";
import { Participant } from "@/lib/types";

const joinTripSchema = z.object({
  name: z.string()
    .min(1, "Name is required"),
  budget: z.number()
    .min(0, "Budget must be 0 or greater"),
  preferences: z.array(z.string())
    .max(5, "Maximum 5 preferences allowed"),
});

type JoinTripForm = z.infer<typeof joinTripSchema>;

interface JoinTripPageProps {
  params: Promise<{
    tripId: string;
  }>;
}

export default function JoinTripPage({ params }: JoinTripPageProps) {
  const { tripId } = React.use(params);
  const [participantAdded, setParticipantAdded] = useState(false);
  const [addedParticipant, setAddedParticipant] = useState<Participant | null>(null);
  const [mounted, setMounted] = useState(false);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const router = useRouter();
  const { getTrip, addParticipant, _hydrated } = useTripStore();

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const trip = _hydrated ? getTrip(tripId) : undefined;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<JoinTripForm>({
    resolver: zodResolver(joinTripSchema),
    defaultValues: {
      name: "",
      budget: 2000,
      preferences: [],
    },
  });

  const preferences = [
    "Adventure Sports", "Beach Activities", "Cultural Sites", "Food Tours",
    "Photography", "Nightlife", "Shopping", "Nature Walks", "Museums",
    "Local Markets", "Water Sports", "Hiking"
  ];

  const togglePreference = (preference: string) => {
    const newPreferences = selectedPreferences.includes(preference)
      ? selectedPreferences.filter(p => p !== preference)
      : [...selectedPreferences, preference];
    
    setSelectedPreferences(newPreferences);
    setValue("preferences", newPreferences);
  };

  const onSubmit = async (data: JoinTripForm) => {
    if (!trip) return;

    try {
      const participant: Participant = {
        id: nanoid(),
        name: data.name,
        budget: data.budget,
        preferences: selectedPreferences,
        votes: [],
        joinedAt: new Date().toISOString(),
      };

      addParticipant(tripId, participant);
      setAddedParticipant(participant);
      setParticipantAdded(true);
      reset();
      setSelectedPreferences([]);
    } catch (error) {
      console.error("Failed to add participant:", error);
    }
  };

  const goToDashboard = () => {
    router.push(`/dashboard/${tripId}`);
  };

  const addAnotherParticipant = () => {
    setParticipantAdded(false);
    setAddedParticipant(null);
    setSelectedPreferences([]);
    reset({ name: "", budget: 2000, preferences: [] });
  };

  if (!_hydrated) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Loading...</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Trip Not Found</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push("/create-trip")}>
                Create New Trip
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (participantAdded) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0A0A0A' }}>
        <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
          <div className="p-4 pb-20 lg:pb-8 space-y-6">
            <div className="pt-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: '#FAFAFA' }}>Successfully Joined!</h1>
              <p className="text-lg" style={{ color: '#A1A1A1' }}>Welcome to the trip! You can now view the dashboard or add more participants.</p>
            </div>
            
            <div 
              className="rounded-2xl p-6" 
              style={{ 
                backgroundColor: '#0A0A0A', 
                border: '1px solid #404040' 
              }}
            >
              <div className="space-y-4">
                <Button 
                  onClick={goToDashboard} 
                  className="w-full py-4 rounded-xl font-medium text-base"
                  style={{
                    backgroundColor: '#22c55e',
                    color: '#0A0A0A',
                    border: 'none'
                  }}
                >
                  Go to Dashboard
                </Button>
                <Button 
                  onClick={addAnotherParticipant} 
                  className="w-full py-4 rounded-xl font-medium text-base"
                  style={{
                    backgroundColor: '#8B8B8B',
                    color: '#0A0A0A',
                    border: 'none'
                  }}
                >
                  Add Another Participant
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const name = watch("name");
  const budget = watch("budget");

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0A' }}>
      <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
        <div className="p-4 pb-20 lg:pb-8 space-y-6">
          {/* Header */}
          <div className="pt-8">
            <h1 className="text-4xl font-bold mb-2" style={{ color: '#FAFAFA' }}>Join Trip</h1>
            <p className="text-lg" style={{ color: '#A1A1A1' }}>Tell us about yourself to join this adventure</p>
          </div>

          {/* Trip Info */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-6" 
            style={{ 
              backgroundColor: '#0A0A0A', 
              border: '1px solid #404040' 
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white">🏖️</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>{trip.name}</h3>
                <p className="text-sm" style={{ color: '#A1A1A1' }}>
                  {mounted ? (
                    `${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`
                  ) : (
                    `${trip.startDate} - ${trip.endDate}`
                  )}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">{trip.participants.length} members</Badge>
                  <Badge variant="outline">Planning</Badge>
                </div>
              </div>
            </div>
          </motion.div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Details */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl p-6" 
              style={{ 
                backgroundColor: '#0A0A0A', 
                border: '1px solid #404040' 
              }}
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2" style={{ color: '#FAFAFA' }}>
                <User className="w-5 h-5" />
                Personal Details
              </h2>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>Full Name</label>
                <Input
                  placeholder="Enter your full name"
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
            </motion.div>

            {/* Budget */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-2xl p-6" 
              style={{ 
                backgroundColor: '#0A0A0A', 
                border: '1px solid #404040' 
              }}
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2" style={{ color: '#FAFAFA' }}>
                <DollarSign className="w-5 h-5" />
                Budget Range
              </h2>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FAFAFA' }}>Maximum Budget (₹)</label>
                <Input
                  type="number"
                  min="0"
                  step="100"
                  placeholder="2000"
                  {...register("budget", { valueAsNumber: true })}
                  className={`bg-transparent text-white ${errors.budget ? "border-red-500" : ""}`}
                  style={{ 
                    backgroundColor: 'transparent',
                    borderColor: errors.budget ? '#ef4444' : '#404040',
                    color: '#A1A1A1'
                  }}
                />
                {errors.budget && (
                  <p className="text-sm mt-1" style={{ color: '#ef4444' }}>{errors.budget.message}</p>
                )}
              </div>
            </motion.div>

            {/* Preferences */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl p-6" 
              style={{ 
                backgroundColor: '#0A0A0A', 
                border: '1px solid #404040' 
              }}
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2" style={{ color: '#FAFAFA' }}>
                <Heart className="w-5 h-5" />
                Travel Preferences
              </h2>
              <div>
                <label className="block text-sm font-medium mb-3" style={{ color: '#FAFAFA' }}>What are you interested in? (Select all that apply)</label>
                <div className="grid grid-cols-2 gap-2">
                  {preferences.map((preference) => (
                    <Badge
                      key={preference}
                      variant={selectedPreferences.includes(preference) ? "default" : "outline"}
                      className="justify-center p-2 cursor-pointer transition-colors"
                      onClick={() => togglePreference(preference)}
                      style={{
                        backgroundColor: selectedPreferences.includes(preference) ? '#22c55e' : 'transparent',
                        borderColor: '#404040',
                        color: selectedPreferences.includes(preference) ? '#0A0A0A' : '#A1A1A1'
                      }}
                    >
                      {preference}
                    </Badge>
                  ))}
                </div>
                {errors.preferences && (
                  <p className="text-sm mt-2" style={{ color: '#ef4444' }}>{errors.preferences.message}</p>
                )}
              </div>
            </motion.div>

            {/* Summary */}
            {name && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="rounded-2xl p-6" 
                style={{ 
                  backgroundColor: '#0A0A0A', 
                  border: '1px solid #404040' 
                }}
              >
                <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span style={{ color: '#A1A1A1' }}>Name:</span>
                    <span style={{ color: '#FAFAFA' }}>{name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span style={{ color: '#A1A1A1' }}>Budget:</span>
                    <span style={{ color: '#FAFAFA' }}>₹{budget}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span style={{ color: '#A1A1A1' }}>Preferences:</span>
                    <span style={{ color: '#FAFAFA' }}>{selectedPreferences.length} selected</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Join Button */}
            <Button 
              type="submit" 
              className="w-full py-4 rounded-xl font-medium text-base"
              disabled={!name || selectedPreferences.length === 0 || isSubmitting}
              style={{
                backgroundColor: '#22c55e',
                color: '#0A0A0A',
                border: 'none'
              }}
            >
              {isSubmitting ? "Joining..." : "Join Trip"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

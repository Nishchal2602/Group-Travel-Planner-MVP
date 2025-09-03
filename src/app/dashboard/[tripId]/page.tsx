"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, Users, Calendar, MapPin, Share2, Copy, Check, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Confetti from "@/components/Confetti";
import BudgetPanel from "@/components/BudgetPanel";
import ItineraryPanel from "@/components/ItineraryPanel";
import DestinationBanner from '@/components/DestinationBanner';
import AttractionsList from '@/components/AttractionsList';
import HistoryList from '@/components/HistoryList';
import { motion } from "framer-motion";
import { useTripStore } from "@/lib/store";

interface DashboardPageProps {
  params: Promise<{
    tripId: string;
  }>;
}

export default function DashboardPage({ params }: DashboardPageProps) {
  const { tripId } = React.use(params);
  const router = useRouter();
  const { getTrip, upsertTrip } = useTripStore();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const trip = getTrip(tripId);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!trip) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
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

  // Calculate budget statistics
  const budgets = trip.participants.map(p => p.budget);
  const avgBudget = budgets.length > 0 ? budgets.reduce((a, b) => a + b, 0) / budgets.length : 0;
  const minBudget = budgets.length > 0 ? Math.min(...budgets) : 0;
  const maxBudget = budgets.length > 0 ? Math.max(...budgets) : 0;

  const copyInviteLink = async () => {
    if (mounted && typeof window !== 'undefined' && trip) {
      try {
        await navigator.clipboard.writeText(`${window.location.origin}/join/${trip.id}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy link:', error);
      }
    }
  };

  const handleFinalizeTrip = () => {
    if (trip && trip.participants.length >= 2) {
      const updatedTrip = {
        ...trip,
        finalized: true,
        updatedAt: new Date().toISOString(),
      };
      upsertTrip(updatedTrip);
      setShowConfetti(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0A' }}>
      <Confetti isFinalized={showConfetti} onComplete={() => setShowConfetti(false)} />
      <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
        <div className="p-4 pb-20 lg:pb-8 space-y-6">
          <div className="pt-8">
            <DestinationBanner destination={trip.destination} />
            <div className="mt-6">
              <h1 className="text-4xl font-bold mb-6" style={{ color: '#FAFAFA' }}>
                {trip.name}
              </h1>
              <p className="text-lg" style={{ color: '#A1A1A1' }}>Track your group adventure progress</p>
            </div>
          </div>

          {/* Tourist Attractions */}
        {trip.destination && (
          <AttractionsList destination={trip.destination} />
        )}
        
        {/* History Section */}
        {trip.destination && (
          <HistoryList destination={trip.destination} />
        )}

        {/* Trip Overview */}
          <div 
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
                <p className="text-sm flex items-center gap-1" style={{ color: '#A1A1A1' }}>
                  <Calendar className="w-3 h-3" />
                  {mounted ? (
                    `${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`
                  ) : (
                    `${trip.startDate} - ${trip.endDate}`
                  )}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-lg" style={{ backgroundColor: '#262626' }}>
                <Users className="w-5 h-5 mx-auto mb-1" style={{ color: '#A1A1A1' }} />
                <p className="text-sm" style={{ color: '#A1A1A1' }}>Participants</p>
                <p className="font-semibold" style={{ color: '#FAFAFA' }}>{trip.participants.length}</p>
              </div>
              <div className="text-center p-3 rounded-lg" style={{ backgroundColor: '#262626' }}>
                <DollarSign className="w-5 h-5 mx-auto mb-1" style={{ color: '#A1A1A1' }} />
                <p className="text-sm" style={{ color: '#A1A1A1' }}>Avg Budget</p>
                <p className="font-semibold" style={{ color: '#FAFAFA' }}>₹{avgBudget.toFixed(0)}</p>
              </div>
            </div>
          </div>

          {/* Budget Summary */}
          <div 
            className="rounded-2xl p-6" 
            style={{ 
              backgroundColor: '#0A0A0A', 
              border: '1px solid #404040' 
            }}
          >
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2" style={{ color: '#FAFAFA' }}>
              <DollarSign className="w-5 h-5" />
              Budget Summary
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm" style={{ color: '#A1A1A1' }}>Average</p>
                <p className="font-semibold" style={{ color: '#22c55e' }}>₹{avgBudget.toFixed(0)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm" style={{ color: '#A1A1A1' }}>Minimum</p>
                <p className="font-semibold" style={{ color: '#FAFAFA' }}>₹{minBudget.toFixed(0)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm" style={{ color: '#A1A1A1' }}>Maximum</p>
                <p className="font-semibold" style={{ color: '#FAFAFA' }}>₹{maxBudget.toFixed(0)}</p>
              </div>
            </div>
          </div>

          {/* Group Preferences */}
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
            <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Preferences</h2>
            {Object.keys(trip.preferencesPool).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {Object.entries(trip.preferencesPool)
                  .sort(([,a], [,b]) => (b as number) - (a as number))
                  .map(([preference, count]) => (
                    <Badge 
                      key={preference} 
                      className="px-3 py-1"
                      style={{
                        backgroundColor: '#262626',
                        borderColor: '#404040',
                        color: '#A1A1A1'
                      }}
                    >
                      {preference} ({count})
                    </Badge>
                  ))}
              </div>
            ) : (
              <p style={{ color: '#A1A1A1' }}>No preferences added yet</p>
            )}
          </motion.div>

          {/* Participants */}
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
            <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Participants</h2>
            {trip.participants.length > 0 ? (
              <div className="space-y-3">
                {trip.participants.map((participant, index) => (
                  <motion.div
                    key={participant.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                    className="flex items-center justify-between p-4 rounded-xl cursor-pointer"
                    style={{ 
                      backgroundColor: '#262626', 
                      border: '1px solid #404040' 
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback style={{ backgroundColor: '#404040', color: '#FAFAFA' }}>
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium" style={{ color: '#FAFAFA' }}>{participant.name}</p>
                        <div className="flex gap-1 mt-1">
                          {participant.preferences.slice(0, 2).map((pref) => (
                            <Badge 
                              key={pref} 
                              className="text-xs px-2 py-1"
                              style={{
                                backgroundColor: 'transparent',
                                borderColor: '#404040',
                                color: '#A1A1A1'
                              }}
                            >
                              {pref}
                            </Badge>
                          ))}
                          {participant.preferences.length > 2 && (
                            <Badge 
                              className="text-xs px-2 py-1"
                              style={{
                                backgroundColor: 'transparent',
                                borderColor: '#404040',
                                color: '#A1A1A1'
                              }}
                            >
                              +{participant.preferences.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium" style={{ color: '#FAFAFA' }}>
                        ₹{participant.budget.toFixed(0)}
                      </p>
                      <Badge 
                        className="text-xs px-2 py-1"
                        style={{
                          backgroundColor: '#22c55e',
                          color: '#0A0A0A',
                          border: 'none'
                        }}
                      >
                        confirmed
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="space-y-4">
                  <p className="mb-4" style={{ color: '#A1A1A1' }}>No participants yet</p>
                  <Button 
                    onClick={copyInviteLink}
                    className="py-3 px-6 rounded-xl font-medium"
                    style={{
                      backgroundColor: '#8B8B8B',
                      color: '#0A0A0A',
                      border: 'none'
                    }}
                  >
                    {copied ? (
                      <><Check className="w-4 h-4 mr-2" />Copied!</>
                    ) : (
                      <><Copy className="w-4 h-4 mr-2" />Copy Invite Link</>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>

          {/* Trip Actions */}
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
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>Trip Actions</h2>
              {trip.participants.length >= 2 && !trip.finalized && (
                <Button
                  onClick={handleFinalizeTrip}
                  className="rounded-xl font-medium"
                  style={{
                    backgroundColor: '#22c55e',
                    color: '#0A0A0A',
                    border: 'none'
                  }}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Finalize Trip
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={copyInviteLink}
                className="flex items-center gap-2 py-4 rounded-xl font-medium text-base"
                style={{
                  backgroundColor: '#8B8B8B',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                {copied ? (
                  <><Check className="w-4 h-4" />Copied!</>
                ) : (
                  <><Share2 className="w-4 h-4" />Invite More</>
                )}
              </Button>
              <Button 
                onClick={() => router.push(`/join/${tripId}`)}
                className="py-4 rounded-xl font-medium text-base"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Join Trip
              </Button>
            </div>
          </motion.div>

          {/* Budget Section */}
          <BudgetPanel trip={trip} />

          {/* Itinerary Section */}
          <ItineraryPanel trip={trip} />
        </div>
      </div>
    </div>
  );
}

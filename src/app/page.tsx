"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0A0A0A' }}>
      <div className="max-w-sm mx-auto lg:max-w-4xl lg:px-8 min-h-screen">
        <div className="p-4 pb-20 lg:pb-8 space-y-6">
          <div className="pt-8 text-center space-y-4">
            <h1 className="text-4xl font-bold" style={{ color: '#FAFAFA' }}>Trip Planner MVP</h1>
            <p className="text-lg" style={{ color: '#A1A1A1' }}>Plan group trips with budget tracking and preference voting</p>
          </div>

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
            <h2 className="text-xl font-semibold mb-6" style={{ color: '#FAFAFA' }}>Get Started</h2>
            <p className="mb-6" style={{ color: '#A1A1A1' }}>Create a new trip or join an existing one</p>
            
            <div className="space-y-4">
              <Button 
                onClick={() => router.push("/create-trip")}
                className="w-full py-4 rounded-xl font-medium text-base"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Create New Trip
              </Button>
              <p className="text-sm text-center" style={{ color: '#A1A1A1' }}>
                Have an invite link? Click it to join a trip directly
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

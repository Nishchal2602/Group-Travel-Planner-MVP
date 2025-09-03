"use client";

import { useState } from "react";
import { Trip, ItineraryDay, ItineraryItem } from "@/lib/types";
import { useTripStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface ItineraryPanelProps {
  trip: Trip;
}

interface ActivityFormData {
  title: string;
  time: string;
  notes: string;
}

export default function ItineraryPanel({ trip }: ItineraryPanelProps) {
  const { addItineraryDay, removeItineraryDay, addItineraryItem, removeItineraryItem, updateItineraryItem } = useTripStore();
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [isEditActivityOpen, setIsEditActivityOpen] = useState(false);
  const [selectedDayId, setSelectedDayId] = useState<string>("");
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [activityForm, setActivityForm] = useState<ActivityFormData>({
    title: "",
    time: "",
    notes: "",
  });

  const handleAddDay = () => {
    const itinerary = trip.itinerary || [];
    let nextDate: string;
    
    if (itinerary.length === 0) {
      nextDate = trip.startDate;
    } else {
      const lastDate = new Date(itinerary[itinerary.length - 1].dateISO);
      lastDate.setDate(lastDate.getDate() + 1);
      nextDate = lastDate.toISOString().split('T')[0];
    }
    
    addItineraryDay(trip.id, nextDate);
  };

  const handleRemoveDay = (dayId: string) => {
    removeItineraryDay(trip.id, dayId);
  };

  const handleAddActivity = (dayId: string) => {
    setSelectedDayId(dayId);
    setActivityForm({ title: "", time: "", notes: "" });
    setIsAddActivityOpen(true);
  };

  const handleEditActivity = (dayId: string, item: ItineraryItem) => {
    setSelectedDayId(dayId);
    setEditingItem(item);
    setActivityForm({
      title: item.title,
      time: item.time || "",
      notes: item.notes || "",
    });
    setIsEditActivityOpen(true);
  };

  const handleSubmitActivity = () => {
    if (!activityForm.title.trim()) return;

    const itemData = {
      title: activityForm.title.trim(),
      time: activityForm.time.trim() || undefined,
      notes: activityForm.notes.trim() || undefined,
    };

    addItineraryItem(trip.id, selectedDayId, itemData);
    setIsAddActivityOpen(false);
    setActivityForm({ title: "", time: "", notes: "" });
  };

  const handleUpdateActivity = () => {
    if (!editingItem || !activityForm.title.trim()) return;

    const updates = {
      title: activityForm.title.trim(),
      time: activityForm.time.trim() || undefined,
      notes: activityForm.notes.trim() || undefined,
    };

    updateItineraryItem(trip.id, selectedDayId, editingItem.id, updates);
    setIsEditActivityOpen(false);
    setEditingItem(null);
    setActivityForm({ title: "", time: "", notes: "" });
  };

  const handleRemoveActivity = (dayId: string, itemId: string) => {
    removeItineraryItem(trip.id, dayId, itemId);
  };

  const formatDate = (dateISO: string) => {
    return new Date(dateISO).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const itinerary = trip.itinerary || [];

  return (
    <div 
      className="rounded-2xl p-6 space-y-6" 
      style={{ 
        backgroundColor: '#0A0A0A', 
        border: '1px solid #404040' 
      }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>
          Itinerary
        </h2>
        <Button
          onClick={handleAddDay}
          className="rounded-xl font-medium"
          style={{
            backgroundColor: '#8B8B8B',
            color: '#0A0A0A',
            border: 'none'
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Day
        </Button>
      </div>

      {itinerary.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 mx-auto mb-4" style={{ color: '#A1A1A1' }} />
          <p style={{ color: '#A1A1A1' }}>No itinerary days yet. Add your first day to get started!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {itinerary.map((day, index) => (
            <motion.div
              key={day.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="rounded-xl p-4 space-y-4"
              style={{ 
                backgroundColor: '#262626', 
                border: '1px solid #404040' 
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold" style={{ color: '#FAFAFA' }}>
                    {formatDate(day.dateISO)}
                  </h3>
                  <p className="text-sm" style={{ color: '#A1A1A1' }}>
                    {day.items.length} {day.items.length === 1 ? 'activity' : 'activities'}
                  </p>
                </div>
                <Button
                  onClick={() => handleRemoveDay(day.id)}
                  variant="ghost"
                  size="sm"
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {day.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: itemIndex * 0.05 }}
                    whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                    className="rounded-lg p-3 space-y-2 cursor-pointer"
                    style={{ 
                      backgroundColor: '#0A0A0A', 
                      border: '1px solid #404040' 
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium" style={{ color: '#FAFAFA' }}>
                            {item.title}
                          </h4>
                          {item.time && (
                            <span 
                              className="text-xs px-2 py-1 rounded"
                              style={{ 
                                backgroundColor: '#404040', 
                                color: '#A1A1A1' 
                              }}
                            >
                              {item.time}
                            </span>
                          )}
                        </div>
                        {item.notes && (
                          <p className="text-sm mt-1" style={{ color: '#A1A1A1' }}>
                            {item.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          onClick={() => handleEditActivity(day.id, item)}
                          variant="ghost"
                          size="sm"
                          className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          onClick={() => handleRemoveActivity(day.id, item.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <Button
                onClick={() => handleAddActivity(day.id)}
                className="w-full rounded-lg font-medium"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Activity
              </Button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Activity Dialog */}
      <Dialog open={isAddActivityOpen} onOpenChange={setIsAddActivityOpen}>
        <DialogContent 
          className="rounded-2xl"
          style={{ 
            backgroundColor: '#0A0A0A', 
            border: '1px solid #404040' 
          }}
        >
          <DialogHeader>
            <DialogTitle style={{ color: '#FAFAFA' }}>Add Activity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title" style={{ color: '#FAFAFA' }}>
                Title *
              </Label>
              <Input
                id="title"
                value={activityForm.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActivityForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter activity title"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div>
              <Label htmlFor="time" style={{ color: '#FAFAFA' }}>
                Time (optional)
              </Label>
              <Input
                id="time"
                value={activityForm.time}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActivityForm(prev => ({ ...prev, time: e.target.value }))}
                placeholder="e.g., 9:00 AM or Morning"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div>
              <Label htmlFor="notes" style={{ color: '#FAFAFA' }}>
                Notes (optional)
              </Label>
              <Textarea
                id="notes"
                value={activityForm.notes}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setActivityForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional details or notes"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setIsAddActivityOpen(false)}
                className="flex-1 rounded-xl font-medium"
                style={{
                  backgroundColor: '#8B8B8B',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitActivity}
                disabled={!activityForm.title.trim()}
                className="flex-1 rounded-xl font-medium"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Add Activity
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Activity Dialog */}
      <Dialog open={isEditActivityOpen} onOpenChange={setIsEditActivityOpen}>
        <DialogContent 
          className="rounded-2xl"
          style={{ 
            backgroundColor: '#0A0A0A', 
            border: '1px solid #404040' 
          }}
        >
          <DialogHeader>
            <DialogTitle style={{ color: '#FAFAFA' }}>Edit Activity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title" style={{ color: '#FAFAFA' }}>
                Title *
              </Label>
              <Input
                id="edit-title"
                value={activityForm.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActivityForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter activity title"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div>
              <Label htmlFor="edit-time" style={{ color: '#FAFAFA' }}>
                Time (optional)
              </Label>
              <Input
                id="edit-time"
                value={activityForm.time}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActivityForm(prev => ({ ...prev, time: e.target.value }))}
                placeholder="e.g., 9:00 AM or Morning"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div>
              <Label htmlFor="edit-notes" style={{ color: '#FAFAFA' }}>
                Notes (optional)
              </Label>
              <Textarea
                id="edit-notes"
                value={activityForm.notes}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setActivityForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional details or notes"
                className="rounded-xl"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #404040',
                  color: '#FAFAFA'
                }}
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setIsEditActivityOpen(false)}
                className="flex-1 rounded-xl font-medium"
                style={{
                  backgroundColor: '#8B8B8B',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateActivity}
                disabled={!activityForm.title.trim()}
                className="flex-1 rounded-xl font-medium"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                Update Activity
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

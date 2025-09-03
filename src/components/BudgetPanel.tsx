"use client";

import { useState } from "react";
import { Trip, Expense } from "@/lib/types";
import { useTripStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, IndianRupee, Trash2, TrendingUp, Users } from "lucide-react";
import { motion } from "framer-motion";

interface BudgetPanelProps {
  trip: Trip;
}

interface ExpenseFormData {
  title: string;
  amount: string;
  paidBy: string;
  splitMethod: 'equal' | 'by-person';
  participants: string[];
}

interface ParticipantBalance {
  id: string;
  name: string;
  budget: number;
  totalOwed: number;
  totalPaid: number;
  balance: number;
}

export default function BudgetPanel({ trip }: BudgetPanelProps) {
  const { addExpense, removeExpense } = useTripStore();
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState<ExpenseFormData>({
    title: "",
    amount: "",
    paidBy: "",
    splitMethod: "equal",
    participants: [],
  });

  const expenses = trip.expenses || [];
  const participants = trip.participants || [];

  // Calculate totals
  const totalBudget = participants.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Calculate per-participant balances
  const calculateParticipantBalances = (): ParticipantBalance[] => {
    return participants.map(participant => {
      let totalOwed = 0;
      let totalPaid = 0;

      expenses.forEach(expense => {
        if (expense.paidBy === participant.id) {
          totalPaid += expense.amount;
        }

        // Calculate what this participant owes for this expense
        const expenseParticipants = expense.participants || participants.map(p => p.id);
        const isParticipantIncluded = expenseParticipants.includes(participant.id);
        
        if (isParticipantIncluded) {
          if (expense.splitMethod === 'equal' || !expense.splitMethod) {
            totalOwed += expense.amount / expenseParticipants.length;
          } else if (expense.splitMethod === 'by-person' && expense.paidBy !== 'group') {
            // For by-person expenses, everyone except the payer owes their share
            if (expense.paidBy !== participant.id) {
              totalOwed += expense.amount / expenseParticipants.length;
            }
          }
        }
      });

      return {
        id: participant.id,
        name: participant.name,
        budget: participant.budget,
        totalOwed: Math.round(totalOwed * 100) / 100,
        totalPaid: Math.round(totalPaid * 100) / 100,
        balance: Math.round((totalPaid - totalOwed) * 100) / 100,
      };
    });
  };

  const participantBalances = calculateParticipantBalances();

  const handleAddExpense = () => {
    if (!expenseForm.title.trim() || !expenseForm.amount.trim()) return;

    const amount = parseFloat(expenseForm.amount);
    if (isNaN(amount) || amount <= 0) return;

    const expenseData = {
      title: expenseForm.title.trim(),
      amount,
      paidBy: expenseForm.paidBy || 'group',
      splitMethod: expenseForm.splitMethod,
      participants: expenseForm.participants.length > 0 ? expenseForm.participants : participants.map(p => p.id),
    };

    addExpense(trip.id, expenseData);
    setIsAddExpenseOpen(false);
    setExpenseForm({ title: "", amount: "", paidBy: "", splitMethod: "equal", participants: [] });
  };

  const handleRemoveExpense = (expenseId: string) => {
    removeExpense(trip.id, expenseId);
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toFixed(2)}`;
  };

  const getProgressPercentage = () => {
    if (totalBudget === 0) return 0;
    return Math.min((totalSpent / totalBudget) * 100, 100);
  };

  const getProgressColor = () => {
    const percentage = getProgressPercentage();
    if (percentage > 90) return '#ef4444'; // red
    if (percentage > 75) return '#f59e0b'; // amber
    return '#22c55e'; // green
  };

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
          Budget & Expenses
        </h2>
        <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
          <DialogTrigger asChild>
            <Button
              className="rounded-xl font-medium"
              style={{
                backgroundColor: '#8B8B8B',
                color: '#0A0A0A',
                border: 'none'
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent 
            className="rounded-2xl"
            style={{ 
              backgroundColor: '#0A0A0A', 
              border: '1px solid #404040' 
            }}
          >
            <DialogHeader>
              <DialogTitle style={{ color: '#FAFAFA' }}>Add Expense</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="expense-title" style={{ color: '#FAFAFA' }}>
                  Title *
                </Label>
                <Input
                  id="expense-title"
                  value={expenseForm.title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setExpenseForm(prev => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter expense title"
                  className="rounded-xl"
                  style={{
                    backgroundColor: 'transparent',
                    border: '1px solid #404040',
                    color: '#FAFAFA'
                  }}
                />
              </div>
              <div>
                <Label htmlFor="expense-amount" style={{ color: '#FAFAFA' }}>
                  Amount *
                </Label>
                <Input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={expenseForm.amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                    setExpenseForm(prev => ({ ...prev, amount: e.target.value }))
                  }
                  placeholder="0.00"
                  className="rounded-xl"
                  style={{
                    backgroundColor: 'transparent',
                    border: '1px solid #404040',
                    color: '#FAFAFA'
                  }}
                />
              </div>
              <div>
                <Label htmlFor="paid-by" style={{ color: '#FAFAFA' }}>
                  Paid By
                </Label>
                <Select value={expenseForm.paidBy} onValueChange={(value: string) => 
                  setExpenseForm(prev => ({ ...prev, paidBy: value }))
                }>
                  <SelectTrigger 
                    className="rounded-xl"
                    style={{
                      backgroundColor: 'transparent',
                      border: '1px solid #404040',
                      color: '#FAFAFA'
                    }}
                  >
                    <SelectValue placeholder="Select who paid" />
                  </SelectTrigger>
                  <SelectContent 
                    style={{ 
                      backgroundColor: '#262626', 
                      border: '1px solid #404040' 
                    }}
                  >
                    <SelectItem value="group" style={{ color: '#FAFAFA' }}>
                      Group
                    </SelectItem>
                    {participants.map(participant => (
                      <SelectItem 
                        key={participant.id} 
                        value={participant.id}
                        style={{ color: '#FAFAFA' }}
                      >
                        {participant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="split-method" style={{ color: '#FAFAFA' }}>
                  Split Method
                </Label>
                <Select value={expenseForm.splitMethod} onValueChange={(value: 'equal' | 'by-person') => 
                  setExpenseForm(prev => ({ ...prev, splitMethod: value }))
                }>
                  <SelectTrigger 
                    className="rounded-xl"
                    style={{
                      backgroundColor: 'transparent',
                      border: '1px solid #404040',
                      color: '#FAFAFA'
                    }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent 
                    style={{ 
                      backgroundColor: '#262626', 
                      border: '1px solid #404040' 
                    }}
                  >
                    <SelectItem value="equal" style={{ color: '#FAFAFA' }}>
                      Split Equally
                    </SelectItem>
                    <SelectItem value="by-person" style={{ color: '#FAFAFA' }}>
                      By Person
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Participant Selection */}
              <div>
                <Label style={{ color: '#FAFAFA' }}>Split Between</Label>
                <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                  {participants.map(participant => (
                    <label key={participant.id} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expenseForm.participants.includes(participant.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setExpenseForm(prev => ({
                              ...prev,
                              participants: [...prev.participants, participant.id]
                            }));
                          } else {
                            setExpenseForm(prev => ({
                              ...prev,
                              participants: prev.participants.filter(id => id !== participant.id)
                            }));
                          }
                        }}
                        className="rounded border-gray-600 bg-transparent"
                      />
                      <span style={{ color: '#FAFAFA' }}>{participant.name}</span>
                    </label>
                  ))}
                </div>
                <p className="text-xs mt-1" style={{ color: '#A1A1A1' }}>
                  {expenseForm.participants.length === 0 ? 'All participants will be included' : `${expenseForm.participants.length} participant(s) selected`}
                </p>
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={() => setIsAddExpenseOpen(false)}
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
                  onClick={handleAddExpense}
                  disabled={!expenseForm.title.trim() || !expenseForm.amount.trim()}
                  className="flex-1 rounded-xl font-medium"
                  style={{
                    backgroundColor: '#22c55e',
                    color: '#0A0A0A',
                    border: 'none'
                  }}
                >
                  Add Expense
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Budget Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl p-4 text-center"
          style={{ 
            backgroundColor: '#262626', 
            border: '1px solid #404040' 
          }}
        >
          <IndianRupee className="w-8 h-8 mx-auto mb-2" style={{ color: '#22c55e' }} />
          <p className="text-sm" style={{ color: '#A1A1A1' }}>Total Budget</p>
          <p className="text-2xl font-bold" style={{ color: '#FAFAFA' }}>
            {formatCurrency(totalBudget)}
          </p>
        </motion.div>
        <div 
          className="rounded-xl p-4 text-center"
          style={{ 
            backgroundColor: '#262626', 
            border: '1px solid #404040' 
          }}
        >
          <TrendingUp className="w-8 h-8 mx-auto mb-2" style={{ color: '#f59e0b' }} />
          <p className="text-sm" style={{ color: '#A1A1A1' }}>Total Spent</p>
          <p className="text-2xl font-bold" style={{ color: '#FAFAFA' }}>
            {formatCurrency(totalSpent)}
          </p>
        </div>
        <div 
          className="rounded-xl p-4 text-center"
          style={{ 
            backgroundColor: '#262626', 
            border: '1px solid #404040' 
          }}
        >
          <Users className="w-8 h-8 mx-auto mb-2" style={{ color: '#8B8B8B' }} />
          <p className="text-sm" style={{ color: '#A1A1A1' }}>Remaining</p>
          <p className="text-2xl font-bold" style={{ color: totalBudget - totalSpent >= 0 ? '#22c55e' : '#ef4444' }}>
            {formatCurrency(totalBudget - totalSpent)}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm" style={{ color: '#A1A1A1' }}>Budget Usage</span>
          <span className="text-sm" style={{ color: '#A1A1A1' }}>
            {getProgressPercentage().toFixed(1)}%
          </span>
        </div>
        <div 
          className="w-full h-3 rounded-full"
          style={{ backgroundColor: '#404040' }}
        >
          <div 
            className="h-3 rounded-full transition-all duration-300"
            style={{ 
              width: `${getProgressPercentage()}%`,
              backgroundColor: getProgressColor()
            }}
          />
        </div>
      </div>

      {/* Participant Balances */}
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#FAFAFA' }}>
          Participant Balances
        </h3>
        <div className="space-y-2">
          {trip.participants.map((participant, index) => {
            const balance = participantBalances.find(pb => pb.id === participant.id)?.balance || 0;
            return (
              <motion.div
                key={participant.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                className="flex justify-between items-center p-3 rounded-lg cursor-pointer"
                style={{ 
                  backgroundColor: '#262626', 
                  border: '1px solid #404040' 
                }}
              >
                <div>
                  <h4 className="font-medium" style={{ color: '#FAFAFA' }}>
                    {participant.name}
                  </h4>
                  <p className="text-sm" style={{ color: '#A1A1A1' }}>
                    Budget: {formatCurrency(participant.budget)}
                  </p>
                </div>
                <span 
                  className="text-sm font-medium"
                  style={{ 
                    color: balance >= 0 ? '#22c55e' : '#ef4444' 
                  }}
                >
                  {balance >= 0 ? '+' : ''}{formatCurrency(balance)}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Expenses List */}
      {expenses.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4" style={{ color: '#FAFAFA' }}>
            Recent Expenses
          </h3>
          <div className="space-y-3">
            {expenses.slice(-5).map((expense, index) => (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                className="flex justify-between items-center p-3 rounded-lg cursor-pointer"
                style={{ 
                  backgroundColor: '#262626', 
                  border: '1px solid #404040' 
                }}
              >
                <div>
                  <h4 className="font-medium" style={{ color: '#FAFAFA' }}>
                    {expense.title}
                  </h4>
                  <p className="text-sm" style={{ color: '#A1A1A1' }}>
                    Paid by {expense.paidBy === 'group' ? 'Group' : participants.find(p => p.id === expense.paidBy)?.name || 'Unknown'} • {expense.splitMethod === 'equal' ? 'Split equally' : 'By person'}
                  </p>
                  {expense.participants && expense.participants.length > 0 && expense.participants.length < participants.length && (
                    <p className="text-xs" style={{ color: '#A1A1A1' }}>
                      Shared by: {expense.participants.map(id => participants.find(p => p.id === id)?.name).filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold" style={{ color: '#FAFAFA' }}>
                    {formatCurrency(expense.amount)}
                  </span>
                  <Button
                    onClick={() => handleRemoveExpense(expense.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {expenses.length === 0 && (
        <div className="text-center py-8">
          <IndianRupee className="w-12 h-12 mx-auto mb-4" style={{ color: '#A1A1A1' }} />
          <p style={{ color: '#A1A1A1' }}>No expenses yet. Add your first expense to start tracking!</p>
        </div>
      )}
    </div>
  );
}

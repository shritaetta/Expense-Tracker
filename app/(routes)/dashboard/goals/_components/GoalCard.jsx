"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { db } from '@/utils/dbConfig'
import { SavingsGoals } from '@/utils/schema'
import { eq } from 'drizzle-orm'
import { toast } from 'sonner'
import { Trash2, ChevronRight, RefreshCw, Zap } from 'lucide-react'
import AddContributionDialog from './AddContributionDialog'
import ShareGoalDialog from './ShareGoalDialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

// Color palettes for goal cards
const PALETTES = [
  { from: 'from-violet-500', to: 'to-purple-600', bg: 'from-violet-50', border: 'border-violet-200', text: 'text-violet-700', bar: 'from-violet-500 to-purple-500', light: 'bg-violet-100' },
  { from: 'from-rose-500', to: 'to-pink-600', bg: 'from-rose-50', border: 'border-rose-200', text: 'text-rose-700', bar: 'from-rose-500 to-pink-500', light: 'bg-rose-100' },
  { from: 'from-amber-500', to: 'to-orange-500', bg: 'from-amber-50', border: 'border-amber-200', text: 'text-amber-700', bar: 'from-amber-500 to-orange-500', light: 'bg-amber-100' },
  { from: 'from-emerald-500', to: 'to-teal-500', bg: 'from-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', bar: 'from-emerald-500 to-teal-500', light: 'bg-emerald-100' },
  { from: 'from-blue-500', to: 'to-cyan-500', bg: 'from-blue-50', border: 'border-blue-200', text: 'text-blue-700', bar: 'from-blue-500 to-cyan-500', light: 'bg-blue-100' },
]

function GoalCard({ goal, refreshData, index }) {
  const palette = PALETTES[index % PALETTES.length]

  const saved = Number(goal.savedAmount) || 0
  const target = Number(goal.targetAmount) || 1
  const progress = Math.min((saved / target) * 100, 100)
  const remaining = target - saved
  const isComplete = saved >= target

  // Days remaining
  let daysLeft = null
  if (goal.targetDate) {
    const today = new Date()
    const end = new Date(goal.targetDate)
    daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24))
  }

  const onDelete = async () => {
    try {
      await db.delete(SavingsGoals).where(eq(SavingsGoals.id, goal.id))
      toast.success('Goal deleted')
      refreshData()
    } catch {
      toast.error('Failed to delete goal')
    }
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 ${palette.border} bg-gradient-to-br ${palette.bg} to-white shadow-sm hover:shadow-xl transition-all duration-300 group`}>
      
      {/* Completed badge */}
      {isComplete && (
        <div className='absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 z-10'>
          ✅ Complete!
        </div>
      )}

      {/* Round-up badge */}
      {goal.roundUpEnabled && !isComplete && (
        <div className={`absolute top-3 right-3 ${palette.light} ${palette.text} text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 z-10`}>
          <Zap className='w-3 h-3' />
          Round-Up
        </div>
      )}

      <div className='p-5'>
        {/* Header */}
        <div className='flex items-start gap-3 mb-4'>
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${palette.from} ${palette.to} flex items-center justify-center shadow-md text-2xl flex-shrink-0`}>
            {goal.icon || '🎯'}
          </div>
          <div className='flex-1 min-w-0'>
            <h3 className='font-bold text-gray-800 text-base truncate'>{goal.name}</h3>
            <p className={`text-sm font-semibold ${palette.text}`}>
              ₹{saved.toLocaleString()} <span className='text-gray-400 font-normal'>of ₹{target.toLocaleString()}</span>
            </p>
            {daysLeft !== null && (
              <p className='text-xs text-gray-400 mt-0.5'>
                {daysLeft > 0 ? `⏳ ${daysLeft} days left` : daysLeft === 0 ? '🔔 Due today!' : `⚠️ ${Math.abs(daysLeft)} days overdue`}
              </p>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className='mb-4'>
          <div className='flex justify-between text-xs text-gray-500 mb-1.5'>
            <span>{progress.toFixed(1)}% saved</span>
            <span>₹{remaining.toLocaleString()} to go</span>
          </div>
          <div className='w-full bg-gray-100 rounded-full h-3 overflow-hidden'>
            <div
              className={`bg-gradient-to-r ${palette.bar} h-3 rounded-full transition-all duration-700 ease-out relative`}
              style={{ width: `${progress}%` }}
            >
              {progress > 15 && (
                <div className='absolute inset-0 bg-white/20 rounded-full animate-pulse' />
              )}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className='flex gap-2 mb-2'>
          <AddContributionDialog goal={goal} refreshData={refreshData} />
          <ShareGoalDialog goal={goal} />
        </div>

        {/* Footer: Detail link + Delete */}
        <div className='flex items-center justify-between mt-1'>
          <Link
            href={`/dashboard/goals/${goal.id}`}
            className={`text-xs ${palette.text} font-medium flex items-center gap-1 hover:underline`}
          >
            View Details <ChevronRight className='w-3 h-3' />
          </Link>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                id={`delete-goal-btn-${goal.id}`}
                className='text-gray-300 hover:text-red-400 transition-colors p-1 rounded'
              >
                <Trash2 className='w-4 h-4' />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this goal?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete <strong>"{goal.name}"</strong> and all its contribution history. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className='bg-red-500 hover:bg-red-600'
                  onClick={onDelete}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  )
}

export default GoalCard

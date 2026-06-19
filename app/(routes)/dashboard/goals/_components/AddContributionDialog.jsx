"use client"
import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/utils/dbConfig'
import { GoalContributions, SavingsGoals } from '@/utils/schema'
import { toast } from 'sonner'
import moment from 'moment'
import { eq, sql } from 'drizzle-orm'
import { PlusCircle } from 'lucide-react'

function AddContributionDialog({ goal, refreshData }) {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const remaining = Number(goal.targetAmount) - Number(goal.savedAmount)

  const onAddContribution = async () => {
    if (!amount || Number(amount) <= 0) return
    setLoading(true)
    try {
      // Insert contribution record
      await db.insert(GoalContributions).values({
        goalId: goal.id,
        amount: String(amount),
        contributorName: 'Me',
        note: note || null,
        createdAt: moment().format('DD/MM/YYYY HH:mm'),
      })

      // Update savedAmount on the goal
      await db.update(SavingsGoals)
        .set({
          savedAmount: sql`${SavingsGoals.savedAmount} + ${String(amount)}`
        })
        .where(eq(SavingsGoals.id, goal.id))

      refreshData()
      toast.success(`₹${amount} added to "${goal.name}"! 🎉`)
      setOpen(false)
      setAmount('')
      setNote('')
    } catch (e) {
      toast.error('Failed to add contribution')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          id={`add-money-btn-${goal.id}`}
          size="sm"
          className='flex-1 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-lg font-medium gap-1'
        >
          <PlusCircle className='w-4 h-4' />
          Add Money
        </Button>
      </DialogTrigger>

      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <span className='text-2xl'>{goal.icon}</span>
            Add to "{goal.name}"
          </DialogTitle>
        </DialogHeader>

        <div className='space-y-4 mt-2'>
          {/* Progress context */}
          <div className='bg-violet-50 rounded-xl p-3 border border-violet-100'>
            <div className='flex justify-between text-sm mb-1'>
              <span className='text-violet-600 font-medium'>Saved</span>
              <span className='text-violet-800 font-bold'>₹{Number(goal.savedAmount).toLocaleString()} / ₹{Number(goal.targetAmount).toLocaleString()}</span>
            </div>
            <div className='w-full bg-violet-100 rounded-full h-2'>
              <div
                className='bg-gradient-to-r from-violet-500 to-purple-500 h-2 rounded-full transition-all'
                style={{ width: `${Math.min((Number(goal.savedAmount) / Number(goal.targetAmount)) * 100, 100)}%` }}
              />
            </div>
            <p className='text-xs text-violet-500 mt-1'>₹{remaining.toLocaleString()} remaining</p>
          </div>

          <div>
            <p className='text-sm font-medium text-gray-700 mb-1'>Amount (₹)</p>
            <Input
              id={`contribution-amount-${goal.id}`}
              type="number"
              placeholder={`Max ₹${remaining.toLocaleString()}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className='border-2 focus:border-violet-400'
            />
          </div>

          <div>
            <p className='text-sm font-medium text-gray-700 mb-1'>Note (optional)</p>
            <Input
              id={`contribution-note-${goal.id}`}
              placeholder="e.g. Saved from today's lunch 🥗"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className='border-2 focus:border-violet-400'
            />
          </div>
        </div>

        <DialogFooter className='mt-2'>
          <Button
            id={`confirm-contribution-btn-${goal.id}`}
            disabled={!amount || Number(amount) <= 0 || loading}
            onClick={onAddContribution}
            className='w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl'
          >
            {loading ? 'Saving...' : '💰 Save Now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddContributionDialog

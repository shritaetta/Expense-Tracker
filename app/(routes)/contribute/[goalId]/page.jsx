"use client"
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { db } from '@/utils/dbConfig'
import { SavingsGoals, GoalContributions } from '@/utils/schema'
import { eq, sql } from 'drizzle-orm'
import { toast } from 'sonner'
import { Gift, Heart, CheckCircle } from 'lucide-react'
import moment from 'moment'

function ContributePage() {
  const { goalId } = useParams()
  const [goal, setGoal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const fetchGoal = async () => {
      try {
        const result = await db.select().from(SavingsGoals).where(eq(SavingsGoals.id, Number(goalId)))
        if (result[0]) setGoal(result[0])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    if (goalId) fetchGoal()
  }, [goalId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name || !amount || Number(amount) <= 0) return
    setSubmitting(true)
    try {
      await db.insert(GoalContributions).values({
        goalId: Number(goalId),
        amount: String(amount),
        contributorName: name,
        note: note || null,
        createdAt: moment().format('DD/MM/YYYY HH:mm'),
      })
      await db.update(SavingsGoals)
        .set({ savedAmount: sql`${SavingsGoals.savedAmount} + ${String(amount)}` })
        .where(eq(SavingsGoals.id, Number(goalId)))

      setSuccess(true)
    } catch (e) {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className='w-12 h-12 border-4 border-violet-300 border-t-violet-600 rounded-full animate-spin mx-auto mb-4' />
          <p className='text-gray-500'>Loading goal...</p>
        </div>
      </div>
    )
  }

  if (!goal) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center'>
        <div className='text-center p-8'>
          <span className='text-6xl mb-4 block'>😕</span>
          <h1 className='text-2xl font-bold text-gray-700 mb-2'>Goal not found</h1>
          <p className='text-gray-400'>This link may have expired or the goal was deleted.</p>
        </div>
      </div>
    )
  }

  const saved = Number(goal.savedAmount)
  const target = Number(goal.targetAmount)
  const progress = Math.min((saved / target) * 100, 100)

  if (success) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center p-4'>
        <div className='max-w-sm w-full text-center'>
          <div className='relative mb-6'>
            <div className='w-24 h-24 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-2xl'>
              <CheckCircle className='text-white w-12 h-12' />
            </div>
            <div className='absolute -top-1 -right-1 text-4xl animate-bounce'>🎉</div>
          </div>
          <h1 className='text-3xl font-bold text-gray-800 mb-3'>Thank you! 💜</h1>
          <p className='text-gray-500 mb-2'>
            You just contributed <strong className='text-violet-700'>₹{Number(amount).toLocaleString()}</strong> toward
          </p>
          <div className='bg-white rounded-2xl border-2 border-violet-100 p-5 shadow-lg mb-6'>
            <span className='text-4xl block mb-2'>{goal.icon}</span>
            <h2 className='font-bold text-xl text-gray-800'>{goal.name}</h2>
            <p className='text-sm text-gray-400 mt-1'>Your kindness brought this dream closer 🌟</p>
          </div>
          <p className='text-sm text-gray-400'>You can close this tab now.</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center p-4'>
      <div className='max-w-md w-full'>
        {/* Header */}
        <div className='text-center mb-6'>
          <div className='w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg'>
            <Gift className='text-white w-8 h-8' />
          </div>
          <h1 className='text-2xl font-bold text-gray-800'>Gift a Goal 🎁</h1>
          <p className='text-gray-500 text-sm'>Help someone reach their dream</p>
        </div>

        {/* Goal Card */}
        <div className='bg-white rounded-3xl shadow-xl border border-violet-100 overflow-hidden mb-6'>
          <div className='bg-gradient-to-r from-violet-500 to-purple-600 p-5'>
            <div className='flex items-center gap-4'>
              <span className='text-5xl'>{goal.icon}</span>
              <div>
                <h2 className='text-white font-bold text-xl'>{goal.name}</h2>
                <p className='text-violet-200 text-sm'>₹{saved.toLocaleString()} saved of ₹{target.toLocaleString()}</p>
              </div>
            </div>
            {/* Progress bar */}
            <div className='mt-4'>
              <div className='w-full bg-white/20 rounded-full h-3'>
                <div
                  className='bg-white h-3 rounded-full transition-all duration-700'
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className='flex justify-between text-violet-200 text-xs mt-1'>
                <span>{progress.toFixed(1)}% complete</span>
                <span>₹{(target - saved).toLocaleString()} to go</span>
              </div>
            </div>
          </div>

          {/* Contribution Form */}
          <div className='p-6'>
            <h3 className='font-bold text-gray-700 mb-4 flex items-center gap-2'>
              <Heart className='w-4 h-4 text-rose-500' />
              Contribute to this goal
            </h3>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-600 mb-1'>Your Name</label>
                <input
                  id="gifter-name"
                  type="text"
                  required
                  placeholder="e.g. Rahul"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className='w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 transition-colors'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-600 mb-1'>Amount (₹)</label>
                <input
                  id="gifter-amount"
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 500"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className='w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 transition-colors'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-600 mb-1'>Message (optional)</label>
                <input
                  id="gifter-note"
                  type="text"
                  placeholder="e.g. Happy Birthday! Enjoy your trip 🎉"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className='w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 transition-colors'
                />
              </div>

              <button
                id="gifter-submit"
                type="submit"
                disabled={submitting || !name || !amount}
                className='w-full py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-violet-200'
              >
                {submitting ? (
                  <>
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                    Processing...
                  </>
                ) : (
                  <>
                    <Gift className='w-5 h-5' />
                    Send ₹{amount || '0'} as Gift
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <p className='text-center text-xs text-gray-400'>
          Powered by Smart Goals · Expense Tracker
        </p>
      </div>
    </div>
  )
}

export default ContributePage

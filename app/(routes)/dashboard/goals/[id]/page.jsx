"use client"
import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { db } from '@/utils/dbConfig'
import { SavingsGoals, GoalContributions } from '@/utils/schema'
import { eq, desc } from 'drizzle-orm'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { ArrowLeft, Target, Gift, Calendar, TrendingUp, Zap } from 'lucide-react'
import Link from 'next/link'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import AddContributionDialog from '../_components/AddContributionDialog'
import ShareGoalDialog from '../_components/ShareGoalDialog'

function GoalDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useUser()
  const [goal, setGoal] = useState(null)
  const [contributions, setContributions] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [goalResult, contribResult] = await Promise.all([
        db.select().from(SavingsGoals).where(eq(SavingsGoals.id, Number(id))),
        db.select().from(GoalContributions)
          .where(eq(GoalContributions.goalId, Number(id)))
          .orderBy(desc(GoalContributions.id)),
      ])
      if (goalResult[0]) setGoal(goalResult[0])
      setContributions(contribResult)
    } catch (e) {
      toast.error('Failed to load goal')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) fetchData()
  }, [id])

  if (loading) {
    return (
      <div className='p-8'>
        <div className='h-8 w-48 bg-slate-200 animate-pulse rounded mb-6' />
        <div className='h-64 bg-slate-100 animate-pulse rounded-2xl' />
      </div>
    )
  }

  if (!goal) {
    return (
      <div className='p-8 text-center'>
        <p className='text-gray-500'>Goal not found.</p>
        <Link href='/dashboard/goals' className='text-violet-600 hover:underline mt-2 inline-block'>← Back to Goals</Link>
      </div>
    )
  }

  const saved = Number(goal.savedAmount)
  const target = Number(goal.targetAmount)
  const progress = Math.min((saved / target) * 100, 100)
  const remaining = target - saved

  // Build cumulative chart data
  const reversed = [...contributions].reverse()
  let cumulative = 0
  const chartData = reversed.map((c) => {
    cumulative += Number(c.amount)
    return {
      date: c.createdAt,
      saved: Math.min(cumulative, target),
    }
  })

  return (
    <div className='p-6 md:p-8 max-w-4xl mx-auto'>
      {/* Back */}
      <Link href='/dashboard/goals' className='inline-flex items-center gap-1 text-sm text-violet-600 hover:underline mb-6'>
        <ArrowLeft className='w-4 h-4' /> Back to Goals
      </Link>

      {/* Goal Header */}
      <div className='bg-gradient-to-br from-violet-500 to-purple-600 rounded-3xl p-6 text-white shadow-xl mb-6'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-4'>
            <span className='text-5xl'>{goal.icon}</span>
            <div>
              <h1 className='text-2xl font-bold'>{goal.name}</h1>
              <p className='text-violet-200 text-sm mt-0.5'>
                {goal.targetDate ? `Target: ${new Date(goal.targetDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'No deadline set'}
              </p>
              {goal.roundUpEnabled && (
                <span className='inline-flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full mt-1'>
                  <Zap className='w-3 h-3' /> Round-Up Active
                </span>
              )}
            </div>
          </div>
          <div className='text-right'>
            <p className='text-violet-200 text-xs'>Progress</p>
            <p className='text-4xl font-bold'>{progress.toFixed(0)}%</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className='mt-5'>
          <div className='w-full bg-white/20 rounded-full h-4 overflow-hidden'>
            <div
              className='bg-white h-4 rounded-full transition-all duration-1000'
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className='flex justify-between text-violet-200 text-sm mt-2'>
            <span>₹{saved.toLocaleString()} saved</span>
            <span>₹{target.toLocaleString()} goal</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className='grid grid-cols-3 gap-4 mb-6'>
        <div className='bg-white border-2 border-violet-100 rounded-2xl p-4 text-center shadow-sm'>
          <Target className='w-5 h-5 text-violet-500 mx-auto mb-1' />
          <p className='text-xs text-gray-400'>Remaining</p>
          <p className='text-lg font-bold text-gray-800'>₹{remaining.toLocaleString()}</p>
        </div>
        <div className='bg-white border-2 border-emerald-100 rounded-2xl p-4 text-center shadow-sm'>
          <Gift className='w-5 h-5 text-emerald-500 mx-auto mb-1' />
          <p className='text-xs text-gray-400'>Contributions</p>
          <p className='text-lg font-bold text-gray-800'>{contributions.length}</p>
        </div>
        <div className='bg-white border-2 border-amber-100 rounded-2xl p-4 text-center shadow-sm'>
          <TrendingUp className='w-5 h-5 text-amber-500 mx-auto mb-1' />
          <p className='text-xs text-gray-400'>Avg. Save</p>
          <p className='text-lg font-bold text-gray-800'>
            ₹{contributions.length > 0 ? Math.round(saved / contributions.length).toLocaleString() : 0}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className='flex gap-3 mb-6'>
        <div className='flex-1'>
          <AddContributionDialog goal={goal} refreshData={fetchData} />
        </div>
        <div className='flex-1'>
          <ShareGoalDialog goal={goal} />
        </div>
      </div>

      {/* Savings Chart */}
      {chartData.length > 1 && (
        <div className='bg-white border-2 border-violet-100 rounded-2xl p-5 mb-6 shadow-sm'>
          <h2 className='font-bold text-gray-700 mb-4 flex items-center gap-2'>
            <TrendingUp className='w-4 h-4 text-violet-500' />
            Savings Over Time
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="goalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `₹${v}`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString()}`, 'Saved']} />
              <Area type="monotone" dataKey="saved" stroke="#8b5cf6" fill="url(#goalGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Contribution History */}
      <div className='bg-white border-2 border-gray-100 rounded-2xl p-5 shadow-sm'>
        <h2 className='font-bold text-gray-700 mb-4 flex items-center gap-2'>
          <Gift className='w-4 h-4 text-violet-500' />
          Contribution History
        </h2>
        {contributions.length === 0 ? (
          <p className='text-gray-400 text-sm text-center py-6'>No contributions yet. Start saving! 💪</p>
        ) : (
          <div className='space-y-3'>
            {contributions.map((c) => (
              <div key={c.id} className='flex items-center justify-between py-3 border-b border-gray-50 last:border-0'>
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center text-sm'>
                    {c.contributorName === 'Me' ? '🙋' : '🎁'}
                  </div>
                  <div>
                    <p className='font-medium text-gray-700 text-sm'>{c.contributorName}</p>
                    <p className='text-xs text-gray-400'>{c.note || 'No note'} · {c.createdAt}</p>
                  </div>
                </div>
                <span className='font-bold text-emerald-600'>+₹{Number(c.amount).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default GoalDetailPage

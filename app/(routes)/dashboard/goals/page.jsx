"use client"
import React, { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { db } from '@/utils/dbConfig'
import { SavingsGoals } from '@/utils/schema'
import { desc, eq } from 'drizzle-orm'
import CreateGoalDialog from './_components/CreateGoalDialog'
import GoalCard from './_components/GoalCard'
import { Target, TrendingUp, Sparkles } from 'lucide-react'

function SmartGoalsPage() {
  const { user } = useUser()
  const [goalList, setGoalList] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchGoals = async () => {
    const email = user?.primaryEmailAddress?.emailAddress
    if (!email) return
    try {
      setLoading(true)
      const result = await db.select()
        .from(SavingsGoals)
        .where(eq(SavingsGoals.createdBy, email))
        .orderBy(desc(SavingsGoals.id))
      setGoalList(result)
    } catch (e) {
      console.error('Failed to fetch goals', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) fetchGoals()
  }, [user])

  // Summary stats
  const totalSaved = goalList.reduce((acc, g) => acc + Number(g.savedAmount), 0)
  const totalTarget = goalList.reduce((acc, g) => acc + Number(g.targetAmount), 0)
  const completedGoals = goalList.filter(g => Number(g.savedAmount) >= Number(g.targetAmount)).length
  const overallProgress = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0

  return (
    <div className='p-6 md:p-8'>
      {/* Page Header */}
      <div className='mb-8'>
        <div className='flex items-center gap-3 mb-1'>
          <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md'>
            <Target className='text-white w-5 h-5' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-800'>Smart Goals</h1>
            <p className='text-sm text-gray-500'>Save small, dream big ✨</p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      {!loading && goalList.length > 0 && (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-8'>
          <div className='bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg'>
            <p className='text-violet-200 text-xs font-medium mb-1'>Total Saved</p>
            <p className='text-2xl font-bold'>₹{totalSaved.toLocaleString()}</p>
          </div>
          <div className='bg-white border-2 border-violet-100 rounded-2xl p-4 shadow-sm'>
            <p className='text-gray-400 text-xs font-medium mb-1'>Target</p>
            <p className='text-2xl font-bold text-gray-800'>₹{totalTarget.toLocaleString()}</p>
          </div>
          <div className='bg-white border-2 border-emerald-100 rounded-2xl p-4 shadow-sm'>
            <p className='text-gray-400 text-xs font-medium mb-1'>Completed</p>
            <p className='text-2xl font-bold text-emerald-600'>{completedGoals} / {goalList.length}</p>
          </div>
          <div className='bg-white border-2 border-amber-100 rounded-2xl p-4 shadow-sm'>
            <p className='text-gray-400 text-xs font-medium mb-1'>Overall</p>
            <p className='text-2xl font-bold text-amber-600'>{overallProgress.toFixed(0)}%</p>
          </div>
        </div>
      )}

      {/* Overall Progress Bar */}
      {!loading && goalList.length > 0 && (
        <div className='bg-white rounded-2xl border-2 border-violet-100 p-5 mb-8 shadow-sm'>
          <div className='flex items-center justify-between mb-3'>
            <div className='flex items-center gap-2'>
              <TrendingUp className='text-violet-500 w-4 h-4' />
              <span className='font-semibold text-gray-700 text-sm'>Overall Savings Progress</span>
            </div>
            <span className='text-sm font-bold text-violet-700'>{overallProgress.toFixed(1)}%</span>
          </div>
          <div className='w-full bg-gray-100 rounded-full h-4 overflow-hidden'>
            <div
              className='bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 h-4 rounded-full transition-all duration-1000 relative'
              style={{ width: `${overallProgress}%` }}
            >
              <div className='absolute inset-0 bg-white/20 animate-pulse rounded-full' />
            </div>
          </div>
          <div className='flex justify-between text-xs text-gray-400 mt-1.5'>
            <span>₹{totalSaved.toLocaleString()} saved</span>
            <span>₹{(totalTarget - totalSaved).toLocaleString()} remaining</span>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {loading ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
          {[1, 2, 3].map(i => (
            <div key={i} className='h-[220px] bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse rounded-2xl' />
          ))}
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
          {/* Create new goal card */}
          <CreateGoalDialog refreshData={fetchGoals} />

          {/* Existing goals */}
          {goalList.map((goal, index) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              refreshData={fetchGoals}
              index={index}
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && goalList.length === 0 && (
        <div className='text-center py-16'>
          <div className='w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4'>
            <Sparkles className='text-violet-400 w-10 h-10' />
          </div>
          <h3 className='text-xl font-bold text-gray-700 mb-2'>No goals yet!</h3>
          <p className='text-gray-400 mb-6'>Create your first Smart Goal and start saving towards something you love.</p>
        </div>
      )}
    </div>
  )
}

export default SmartGoalsPage

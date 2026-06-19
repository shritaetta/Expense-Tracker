"use client"
import React, { useState } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import EmojiPicker from 'emoji-picker-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { db } from '@/utils/dbConfig'
import { SavingsGoals } from '@/utils/schema'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import moment from 'moment'
import { Plus, Sparkles } from 'lucide-react'

function CreateGoalDialog({ refreshData }) {
  const [emojiIcon, setEmojiIcon] = useState('🎯')
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false)
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [roundUpEnabled, setRoundUpEnabled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const { user } = useUser()

  const onCreateGoal = async () => {
    if (!name || !targetAmount) return
    setLoading(true)
    try {
      const result = await db.insert(SavingsGoals)
        .values({
          name,
          targetAmount: String(targetAmount),
          savedAmount: '0',
          icon: emojiIcon,
          targetDate: targetDate || null,
          roundUpEnabled,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format('DD/MM/YYYY'),
        })
        .returning({ insertedId: SavingsGoals.id })

      if (result) {
        refreshData()
        toast.success('🎯 Smart Goal created! Start saving!')
        setOpen(false)
        setName('')
        setTargetAmount('')
        setTargetDate('')
        setRoundUpEnabled(false)
        setEmojiIcon('🎯')
      }
    } catch (e) {
      toast.error('Failed to create goal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div
          id="create-goal-trigger"
          className='relative overflow-hidden rounded-2xl border-2 border-dashed border-violet-300 bg-gradient-to-br from-violet-50 to-purple-50 p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:shadow-lg hover:border-violet-400 transition-all duration-300 group min-h-[200px]'
        >
          <div className='w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300'>
            <Plus className='text-white w-7 h-7' />
          </div>
          <div className='text-center'>
            <h2 className='font-bold text-violet-700 text-lg'>Create New Goal</h2>
            <p className='text-sm text-violet-400'>Start your savings journey ✨</p>
          </div>
        </div>
      </DialogTrigger>

      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <Sparkles className='text-violet-500 w-5 h-5' />
            Create a Smart Goal
          </DialogTitle>
          <DialogDescription asChild>
            <div className='mt-4 space-y-4'>
              {/* Emoji Picker */}
              <div className='relative'>
                <p className='text-sm font-medium text-gray-700 mb-1'>Pick an Icon</p>
                <Button
                  variant="outline"
                  size="lg"
                  className='text-2xl border-2 border-dashed hover:border-violet-400 hover:bg-violet-50'
                  onClick={() => setOpenEmojiPicker(!openEmojiPicker)}
                >
                  {emojiIcon}
                </Button>
                <div className='absolute z-30 mt-1'>
                  <EmojiPicker
                    open={openEmojiPicker}
                    onEmojiClick={(e) => {
                      setEmojiIcon(e.emoji)
                      setOpenEmojiPicker(false)
                    }}
                  />
                </div>
              </div>

              {/* Goal Name */}
              <div>
                <p className='text-sm font-medium text-gray-700 mb-1'>Goal Name</p>
                <Input
                  id="goal-name-input"
                  placeholder="e.g. New iPhone, Goa Trip 🏖️"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className='border-2 focus:border-violet-400'
                />
              </div>

              {/* Target Amount */}
              <div>
                <p className='text-sm font-medium text-gray-700 mb-1'>Target Amount (₹)</p>
                <Input
                  id="goal-amount-input"
                  type="number"
                  placeholder="e.g. 15000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className='border-2 focus:border-violet-400'
                />
              </div>

              {/* Target Date */}
              <div>
                <p className='text-sm font-medium text-gray-700 mb-1'>Target Date (optional)</p>
                <Input
                  id="goal-date-input"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className='border-2 focus:border-violet-400'
                />
              </div>

              {/* Round-Up Toggle */}
              <div className='flex items-center justify-between p-3 bg-violet-50 rounded-xl border border-violet-200'>
                <div>
                  <p className='text-sm font-semibold text-violet-800'>Round-Up Savings</p>
                  <p className='text-xs text-violet-500'>Auto-save spare change from transactions</p>
                </div>
                <button
                  id="roundup-toggle"
                  type="button"
                  onClick={() => setRoundUpEnabled(!roundUpEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${roundUpEnabled ? 'bg-violet-600' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-300 ${roundUpEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            id="create-goal-btn"
            disabled={!(name && targetAmount) || loading}
            onClick={onCreateGoal}
            className='w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl py-2'
          >
            {loading ? 'Creating...' : '🚀 Create Goal'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateGoalDialog

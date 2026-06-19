"use client"
import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Share2, Copy, CheckCheck, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

function ShareGoalDialog({ goal }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/contribute/${goal.id}`
    : `/contribute/${goal.id}`

  const progress = Math.min((Number(goal.savedAmount) / Number(goal.targetAmount)) * 100, 100)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success('Link copied to clipboard!')
      setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.error('Failed to copy')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          id={`share-goal-btn-${goal.id}`}
          size="sm"
          variant="outline"
          className='flex-1 border-2 border-violet-200 text-violet-700 hover:bg-violet-50 hover:border-violet-400 rounded-lg font-medium gap-1'
        >
          <Share2 className='w-4 h-4' />
          Share
        </Button>
      </DialogTrigger>

      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-lg'>
            <Share2 className='text-violet-500 w-5 h-5' />
            Share Your Goal
          </DialogTitle>
        </DialogHeader>

        <div className='space-y-4 mt-2'>
          {/* Goal preview card */}
          <div className='bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-4 border border-violet-100'>
            <div className='flex items-center gap-3 mb-3'>
              <span className='text-3xl'>{goal.icon}</span>
              <div>
                <h3 className='font-bold text-gray-800'>{goal.name}</h3>
                <p className='text-sm text-gray-500'>Goal: ₹{Number(goal.targetAmount).toLocaleString()}</p>
              </div>
            </div>
            <div className='w-full bg-white/60 rounded-full h-3 border border-violet-100'>
              <div
                className='bg-gradient-to-r from-violet-500 to-purple-500 h-3 rounded-full transition-all'
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className='flex justify-between text-xs text-violet-600 mt-1'>
              <span>₹{Number(goal.savedAmount).toLocaleString()} saved</span>
              <span>{progress.toFixed(0)}% done</span>
            </div>
          </div>

          {/* Invite message */}
          <div className='bg-amber-50 border border-amber-200 rounded-xl p-3'>
            <p className='text-sm text-amber-800 font-medium'>🎁 Let friends contribute to your dream!</p>
            <p className='text-xs text-amber-600 mt-1'>Share this link and anyone can chip in — no login needed.</p>
          </div>

          {/* Shareable link */}
          <div>
            <p className='text-sm font-medium text-gray-700 mb-2'>Shareable Link</p>
            <div className='flex gap-2'>
              <div className='flex-1 bg-gray-50 border-2 border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 truncate font-mono'>
                {shareUrl}
              </div>
              <Button
                id={`copy-share-link-${goal.id}`}
                onClick={handleCopy}
                variant="outline"
                className='border-2 border-violet-200 text-violet-700 hover:bg-violet-50 shrink-0'
              >
                {copied ? <CheckCheck className='w-4 h-4 text-green-500' /> : <Copy className='w-4 h-4' />}
              </Button>
            </div>
          </div>

          <Button
            id={`open-share-link-${goal.id}`}
            variant="outline"
            className='w-full border-2 border-violet-200 text-violet-700 hover:bg-violet-50 gap-2'
            onClick={() => window.open(shareUrl, '_blank')}
          >
            <ExternalLink className='w-4 h-4' />
            Preview Gifting Page
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ShareGoalDialog

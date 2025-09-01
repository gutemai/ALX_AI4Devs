'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { submitVote } from '@/lib/actions'
import { Poll, PollOption } from '@/lib/types'
import { formatDate } from '@/lib/utils'

interface PollDisplayProps {
  poll: Poll
  userId?: string
}

export default function PollDisplay({ poll, userId }: PollDisplayProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isVoting, setIsVoting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [localPoll, setLocalPoll] = useState<Poll>(poll)

  const totalVotes = localPoll.options.reduce((sum, option) => sum + option.votes, 0)

  const handleVote = async () => {
    if (!selectedOption) return
    
    setIsVoting(true)
    setError(null)
    
    try {
      const result = await submitVote(poll.id, selectedOption, userId)
      
      if (result.success) {
        setHasVoted(true)
        // Update local state to reflect the vote
        setLocalPoll(prev => ({
          ...prev,
          options: prev.options.map(option => 
            option.id === selectedOption 
              ? { ...option, votes: option.votes + 1 }
              : option
          )
        }))
      } else {
        setError(result.error || 'Failed to submit vote')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsVoting(false)
    }
  }

  const getPercentage = (votes: number) => {
    if (totalVotes === 0) return 0
    return Math.round((votes / totalVotes) * 100)
  }

  const isExpired = poll.expires_at && new Date(poll.expires_at) < new Date()

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">{poll.title}</CardTitle>
        {poll.description && (
          <CardDescription className="text-base">{poll.description}</CardDescription>
        )}
        <div className="text-sm text-gray-500 space-y-1">
          <p>Created: {formatDate(new Date(poll.created_at))}</p>
          {poll.expires_at && (
            <p className={isExpired ? 'text-red-500' : ''}>
              {isExpired ? 'Expired: ' : 'Expires: '}
              {formatDate(new Date(poll.expires_at))}
            </p>
          )}
          <p>Total votes: {totalVotes}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasVoted && !isExpired ? (
          <>
            <div className="space-y-3">
              {localPoll.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <input
                    type="radio"
                    id={option.id}
                    name="poll-option"
                    value={option.id}
                    checked={selectedOption === option.id}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    className="h-4 w-4 text-blue-600"
                  />
                  <label htmlFor={option.id} className="flex-1 cursor-pointer">
                    {option.text}
                  </label>
                </div>
              ))}
            </div>
            
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
            
            <Button
              onClick={handleVote}
              disabled={!selectedOption || isVoting}
              className="w-full"
            >
              {isVoting ? 'Submitting vote...' : 'Submit Vote'}
            </Button>
          </>
        ) : (
          <div className="space-y-4">
            {localPoll.options.map((option) => {
              const percentage = getPercentage(option.votes)
              return (
                <div key={option.id} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{option.text}</span>
                    <span className="font-medium">
                      {option.votes} votes ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
            
            {hasVoted && (
              <p className="text-sm text-green-600 text-center font-medium">
                Thank you for voting!
              </p>
            )}
            
            {isExpired && (
              <p className="text-sm text-red-500 text-center font-medium">
                This poll has expired and is no longer accepting votes.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

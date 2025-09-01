'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createPoll } from '@/lib/actions'
import { CreatePollData } from '@/lib/types'

const createPollSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  options: z.array(z.string().min(1, 'Option text is required')).min(2, 'At least 2 options are required').max(10, 'Maximum 10 options allowed'),
  expiresAt: z.string().optional(),
})

type CreatePollFormData = z.infer<typeof createPollSchema>

export default function CreatePollForm({ userId }: { userId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [pollId, setPollId] = useState<string | null>(null)
  
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreatePollFormData>({
    resolver: zodResolver(createPollSchema),
    defaultValues: {
      options: ['', ''],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'options',
  })

  const onSubmit = async (data: CreatePollFormData) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const pollData: CreatePollData = {
        title: data.title,
        description: data.description,
        options: data.options.filter(option => option.trim() !== ''),
        expiresAt: data.expiresAt || undefined,
      }
      
      const result = await createPoll(pollData, userId)
      
      if (result.success) {
        setSuccess(true)
        setPollId(result.pollId)
        reset()
      } else {
        setError(result.error || 'Failed to create poll')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const addOption = () => {
    if (fields.length < 10) {
      append('')
    }
  }

  const removeOption = (index: number) => {
    if (fields.length > 2) {
      remove(index)
    }
  }

  if (success && pollId) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <h3 className="text-lg font-semibold text-green-600">
              Poll created successfully!
            </h3>
            <p className="text-sm text-gray-600">
              Your poll has been created and is ready to share.
            </p>
            <div className="space-y-2">
              <p className="text-sm font-medium">Poll ID: {pollId}</p>
              <p className="text-sm text-gray-600">
                Share this link: {window.location.origin}/poll/{pollId}
              </p>
            </div>
            <Button 
              onClick={() => {
                setSuccess(false)
                setPollId(null)
              }}
              variant="outline"
            >
              Create Another Poll
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Poll</CardTitle>
        <CardDescription>
          Create a new poll and share it with others to get their votes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Poll Title *</label>
            <Input
              {...register('title')}
              placeholder="What's your question?"
              disabled={isLoading}
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Description (Optional)</label>
            <Input
              {...register('description')}
              placeholder="Add more context to your poll..."
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Poll Options *</label>
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    {...register(`options.${index}`)}
                    placeholder={`Option ${index + 1}`}
                    disabled={isLoading}
                  />
                  {fields.length > 2 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeOption(index)}
                      disabled={isLoading}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              {errors.options && (
                <p className="text-sm text-red-500">{errors.options.message}</p>
              )}
            </div>
            {fields.length < 10 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
                disabled={isLoading}
              >
                Add Option
              </Button>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Expiration Date (Optional)</label>
            <Input
              {...register('expiresAt')}
              type="datetime-local"
              disabled={isLoading}
            />
          </div>
          
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Creating poll...' : 'Create Poll'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

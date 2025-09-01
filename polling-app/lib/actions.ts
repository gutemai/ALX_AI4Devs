'use server'

import { createServerSupabaseClient } from './supabase'
import { generatePollId } from './utils'
import { CreatePollData } from './types'

export async function createPoll(data: CreatePollData, userId: string) {
  try {
    const supabase = createServerSupabaseClient()
    
    const pollId = generatePollId()
    
    // Create the poll
    const { error: pollError } = await supabase
      .from('polls')
      .insert({
        id: pollId,
        title: data.title,
        description: data.description,
        created_by: userId,
        is_active: true,
        expires_at: data.expires_at
      })
    
    if (pollError) throw pollError
    
    // Create poll options
    const options = data.options.map((text, index) => ({
      id: generatePollId(),
      poll_id: pollId,
      text,
      votes: 0
    }))
    
    const { error: optionsError } = await supabase
      .from('poll_options')
      .insert(options)
    
    if (optionsError) throw optionsError
    
    return { success: true, pollId }
  } catch (error) {
    console.error('Error creating poll:', error)
    return { success: false, error: 'Failed to create poll' }
  }
}

export async function submitVote(pollId: string, optionId: string, userId?: string) {
  try {
    const supabase = createServerSupabaseClient()
    
    // Check if user already voted on this poll
    if (userId) {
      const { data: existingVote } = await supabase
        .from('votes')
        .select('id')
        .eq('poll_id', pollId)
        .eq('user_id', userId)
        .single()
      
      if (existingVote) {
        return { success: false, error: 'You have already voted on this poll' }
      }
    }
    
    // Create the vote
    const { error: voteError } = await supabase
      .from('votes')
      .insert({
        poll_id: pollId,
        option_id: optionId,
        user_id: userId
      })
    
    if (voteError) throw voteError
    
    // Update the option vote count
    const { error: updateError } = await supabase
      .from('poll_options')
      .update({ votes: supabase.rpc('increment_votes') })
      .eq('id', optionId)
    
    if (updateError) throw updateError
    
    return { success: true }
  } catch (error) {
    console.error('Error submitting vote:', error)
    return { success: false, error: 'Failed to submit vote' }
  }
}

export async function getPoll(pollId: string) {
  try {
    const supabase = createServerSupabaseClient()
    
    const { data: poll, error: pollError } = await supabase
      .from('polls')
      .select(`
        *,
        options: poll_options(*)
      `)
      .eq('id', pollId)
      .single()
    
    if (pollError) throw pollError
    
    return { success: true, poll }
  } catch (error) {
    console.error('Error fetching poll:', error)
    return { success: false, error: 'Failed to fetch poll' }
  }
}

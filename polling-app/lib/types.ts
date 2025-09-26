export interface User {
  id: string
  email: string
  created_at: string
}

export interface Poll {
  id: string
  title: string
  description?: string
  created_by: string
  created_at: string
  expires_at?: string
  is_active: boolean
  allow_multiple_votes: boolean
  require_authentication: boolean
  options: PollOption[]
}

export interface PollOption {
  id: string
  poll_id: string
  text: string
  votes: number
  created_at: string
}

export interface Vote {
  id: string
  poll_id: string
  option_id: string
  user_id?: string
  created_at: string
  ip_address?: string
  user_agent?: string
}

export interface CreatePollData {
  title: string
  description?: string
  options: string[]
  expires_at?: string
  allow_multiple_votes?: boolean
  require_authentication?: boolean
}

export interface PollWithResults extends Poll {
  total_votes: number
  user_has_voted: boolean
  user_vote_option_id?: string
}

export interface PollResults {
  option_id: string
  poll_id: string
  option_text: string
  vote_count: number
  percentage: number
}

export interface CreateVoteData {
  poll_id: string
  option_id: string
  user_id?: string
  ip_address?: string
  user_agent?: string
}

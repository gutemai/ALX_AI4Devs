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
  options: PollOption[]
}

export interface PollOption {
  id: string
  poll_id: string
  text: string
  votes: number
}

export interface Vote {
  id: string
  poll_id: string
  option_id: string
  user_id?: string
  created_at: string
  ip_address?: string
}

export interface CreatePollData {
  title: string
  description?: string
  options: string[]
  expires_at?: string
}

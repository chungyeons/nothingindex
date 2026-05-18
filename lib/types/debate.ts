export type AgentSide = 'bull' | 'bear'

export interface DebateMessage {
  id: string
  side: AgentSide
  content: string
  round: number
  timestamp: string
}

export interface DebateState {
  ticker: string
  company: string
  currentPrice: number
  priceChange: number
  status: 'idle' | 'loading' | 'streaming' | 'done'
  messages: DebateMessage[]
  currentRound: number
  totalRounds: number
  votes: { bull: number; bear: number }
  userVote: AgentSide | null
}

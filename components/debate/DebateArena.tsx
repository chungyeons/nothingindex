'use client'

import { useEffect, useRef, useState } from 'react'
import { DebateMessage, AgentSide } from '@/lib/types/debate'
import { ChatBubble } from './ChatBubble'

interface StreamingState {
  id: string
  side: AgentSide
  content: string
  round: number
}

export function DebateArena({ ticker, onDone }: { ticker: string; onDone: () => void }) {
  const [messages, setMessages] = useState<DebateMessage[]>([])
  const [streaming, setStreaming] = useState<StreamingState | null>(null)
  const [currentRound, setCurrentRound] = useState(1)
  const [done, setDone] = useState(false)
  const [userVote, setUserVote] = useState<AgentSide | null>(null)
  const [votes, setVotes] = useState({ bull: 0, bear: 0 })
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    const sideMap: Record<string, AgentSide> = {}
    const contentMap: Record<string, string> = {}
    const roundMap: Record<string, number> = {}

    async function run() {
      const res = await fetch('/api/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker }),
        signal: ctrl.signal,
      })
      const reader = res.body!.getReader()
      const dec = new TextDecoder()
      while (true) {
        const { done: d, value } = await reader.read()
        if (d) break
        for (const line of dec.decode(value).split('\n')) {
          if (!line.startsWith('data: ')) continue
          try {
            const ev = JSON.parse(line.slice(6))
            if (ev.type === 'round-start') {
              setCurrentRound(ev.round)
            } else if (ev.type === 'bull' || ev.type === 'bear') {
              sideMap[ev.id] = ev.type as AgentSide
              roundMap[ev.id] = ev.round
              contentMap[ev.id] = (contentMap[ev.id] ?? '') + ev.content
              setStreaming({ id: ev.id, side: ev.type, content: contentMap[ev.id], round: ev.round })
            } else if (ev.type === 'message-done') {
              setStreaming(null)
              setMessages((prev) => [
                ...prev,
                { id: ev.id, side: sideMap[ev.id], content: contentMap[ev.id] ?? '', round: roundMap[ev.id] ?? 1, timestamp: new Date().toISOString() },
              ])
            } else if (ev.type === 'done') {
              setDone(true)
              onDone()
            }
          } catch {}
        }
      }
    }

    run().catch(() => {})
    return () => ctrl.abort()
  }, [ticker])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streaming])

  function handleVote(side: AgentSide) {
    if (userVote) return
    setUserVote(side)
    setVotes((v) => ({ ...v, [side]: v[side] + 1 }))
  }

  const displayed: DebateMessage[] = streaming
    ? [...messages, { id: streaming.id, side: streaming.side, content: streaming.content, round: streaming.round, timestamp: '' }]
    : messages

  return (
    <div className="flex flex-col gap-5">
      {/* Status bar */}
      <div
        className="flex items-center justify-between pb-4"
        style={{ borderBottom: '1px solid rgba(60,60,67,0.12)' }}
      >
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold" style={{ color: '#1a8a35' }}>🐂 Bull</span>
          <span className="text-sm" style={{ color: '#aeaeb2' }}>vs</span>
          <span className="text-sm font-semibold" style={{ color: '#d70015' }}>🐻 Bear</span>
        </div>
        <div
          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full"
          style={{ backgroundColor: '#f2f2f7', color: '#6e6e73' }}
        >
          {done ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#aeaeb2' }} />
              토론 종료
            </>
          ) : (
            <>
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: '#007aff' }}
              />
              Round {currentRound} 진행 중
            </>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-5 min-h-[200px]">
        {displayed.length === 0 && (
          <div
            className="flex items-center justify-center py-16 text-sm"
            style={{ color: '#aeaeb2' }}
          >
            <span className="animate-pulse">에이전트 분석 중...</span>
          </div>
        )}
        {displayed.map((msg) => (
          <ChatBubble key={msg.id} message={msg} isStreaming={streaming?.id === msg.id} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Vote */}
      {done && (
        <div className="pt-5 space-y-3" style={{ borderTop: '1px solid rgba(60,60,67,0.12)' }}>
          <p className="text-sm text-center font-semibold" style={{ color: '#6e6e73' }}>
            누가 더 설득력 있었나요?
          </p>
          <div className="flex gap-3">
            {(['bull', 'bear'] as AgentSide[]).map((side) => {
              const isBull = side === 'bull'
              const active = userVote === side
              const faded = userVote && userVote !== side
              return (
                <button
                  key={side}
                  onClick={() => handleVote(side)}
                  disabled={!!userVote}
                  className="flex-1 py-3 rounded-2xl text-sm font-semibold transition-all duration-200"
                  style={{
                    backgroundColor: active
                      ? isBull ? 'rgba(52,199,89,0.12)' : 'rgba(255,59,48,0.08)'
                      : '#f5f5f7',
                    border: `1.5px solid ${
                      active
                        ? isBull ? 'rgba(52,199,89,0.5)' : 'rgba(255,59,48,0.4)'
                        : faded
                        ? 'rgba(60,60,67,0.1)'
                        : isBull ? 'rgba(52,199,89,0.3)' : 'rgba(255,59,48,0.25)'
                    }`,
                    color: active
                      ? isBull ? '#1a8a35' : '#d70015'
                      : faded
                      ? '#aeaeb2'
                      : isBull ? '#1a8a35' : '#d70015',
                    opacity: faded ? 0.45 : 1,
                    cursor: userVote ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isBull ? '🐂 Bull 승리' : '🐻 Bear 승리'}
                  {userVote && (
                    <span className="ml-1.5 text-xs font-normal" style={{ opacity: 0.65 }}>
                      {votes[side]}표
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

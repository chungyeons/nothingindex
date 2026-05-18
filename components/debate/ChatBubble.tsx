import { DebateMessage } from '@/lib/types/debate'

export function ChatBubble({ message, isStreaming }: { message: DebateMessage; isStreaming?: boolean }) {
  const isBull = message.side === 'bull'

  return (
    <div className={`flex gap-3 items-end ${isBull ? 'flex-row' : 'flex-row-reverse'}`}>
      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 mb-0.5"
        style={{
          backgroundColor: isBull ? 'rgba(52,199,89,0.12)' : 'rgba(255,59,48,0.1)',
          border: `1.5px solid ${isBull ? 'rgba(52,199,89,0.3)' : 'rgba(255,59,48,0.25)'}`,
        }}
      >
        {isBull ? '🐂' : '🐻'}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[78%] ${isBull ? 'items-start' : 'items-end'}`}>
        <span
          className="text-xs font-medium px-1"
          style={{ color: isBull ? '#1a8a35' : '#d70015' }}
        >
          {isBull ? 'Bull Analyst' : 'Bear Analyst'} · Round {message.round}
        </span>

        <div
          className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
          style={
            isBull
              ? {
                  backgroundColor: 'rgba(52,199,89,0.1)',
                  border: '1px solid rgba(52,199,89,0.2)',
                  color: '#1d1d1f',
                  borderBottomLeftRadius: 6,
                }
              : {
                  backgroundColor: 'rgba(255,59,48,0.08)',
                  border: '1px solid rgba(255,59,48,0.18)',
                  color: '#1d1d1f',
                  borderBottomRightRadius: 6,
                }
          }
        >
          {message.content}
          {isStreaming && (
            <span
              className="inline-block w-0.5 h-4 ml-1 align-middle animate-pulse"
              style={{
                backgroundColor: isBull ? '#34c759' : '#ff3b30',
                borderRadius: 2,
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

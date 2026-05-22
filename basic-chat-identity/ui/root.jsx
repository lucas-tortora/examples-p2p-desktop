import { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

function App () {
  const { messages, addMessage } = useWorker()
  const [input, setInput] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  const onSend = () => {
    const value = input.trim()
    if (!value) return
    addMessage(value)
    setInput('')
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 h-screen flex flex-col font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <h1 className='text-base font-medium tracking-tight'>Chat</h1>
          <span className='rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400'>Identity</span>
        </div>
        <span className='text-xs text-neutral-500'>{messages.length} message{messages.length === 1 ? '' : 's'}</span>
      </header>
      <main ref={listRef} className='flex-1 overflow-y-auto px-6 py-4 space-y-2'>
        {messages.length === 0 ? (
          <div className='flex h-full items-center justify-center text-sm text-neutral-500'>
            No messages yet.
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className='rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3'>
              <div className='mb-1 flex items-baseline gap-2'>
                <span className='text-sm font-medium text-neutral-200'>{msg.info.name}</span>
                <span
                  className={`text-[10px] ${msg.info.verified ? 'text-emerald-400' : 'text-rose-400'}`}
                  title={msg.info.verified ? 'Signature verified' : 'Signature invalid'}
                >
                  {msg.info.verified ? '● verified' : '○ unverified'}
                </span>
                <span className='ml-auto text-xs text-neutral-500'>{new Date(msg.info.at).toLocaleTimeString()}</span>
              </div>
              <p className='text-sm text-neutral-100 break-words whitespace-pre-wrap'>{msg.text}</p>
            </div>
          ))
        )}
      </main>
      <footer className='px-6 py-4 border-t border-neutral-900'>
        <form onSubmit={e => { e.preventDefault(); onSend() }} className='flex gap-2'>
          <input
            type='text'
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='Type a message...'
            className='flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
          />
          <button
            type='submit'
            disabled={!input.trim()}
            className='rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-30 transition'
          >
            Send
          </button>
        </form>
      </footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

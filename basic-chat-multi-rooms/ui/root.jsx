import { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

function App () {
  const { rooms, messages, addRoom, joinRoom, addMessage } = useWorker()

  const [selectedRoomId, setSelectedRoomId] = useState()
  const [roomNameInput, setRoomNameInput] = useState('')
  const [roomInviteInput, setRoomInviteInput] = useState('')
  const [messageInput, setMessageInput] = useState('')
  const listRef = useRef(null)

  const roomId = selectedRoomId || rooms[0]?.id
  const room = rooms.find(r => r.id === roomId)
  const roomMessages = messages[roomId] || []

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [roomMessages])

  const onCreateRoom = () => {
    const name = roomNameInput.trim()
    if (!name) return
    addRoom(name)
    setRoomNameInput('')
  }

  const onJoinRoom = () => {
    const invite = roomInviteInput.trim()
    if (!invite) return
    joinRoom(invite)
    setRoomInviteInput('')
  }

  const onSendMessage = () => {
    const text = messageInput.trim()
    if (!text || !roomId) return
    addMessage(text, roomId)
    setMessageInput('')
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 h-screen flex font-sans antialiased'>
      <aside className='w-72 border-r border-neutral-900 flex flex-col'>
        <header className='px-5 py-4 border-b border-neutral-900'>
          <h1 className='text-base font-medium tracking-tight'>Rooms</h1>
        </header>
        <div className='p-3 space-y-2 border-b border-neutral-900'>
          <form onSubmit={e => { e.preventDefault(); onCreateRoom() }} className='flex gap-2'>
            <input
              value={roomNameInput}
              onChange={e => setRoomNameInput(e.target.value)}
              placeholder='New room name'
              className='flex-1 rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
            />
            <button type='submit' className='rounded-lg bg-white text-black px-3 py-1.5 text-xs font-medium hover:bg-neutral-200 transition'>Create</button>
          </form>
          <form onSubmit={e => { e.preventDefault(); onJoinRoom() }} className='flex gap-2'>
            <input
              value={roomInviteInput}
              onChange={e => setRoomInviteInput(e.target.value)}
              placeholder='Paste invite'
              className='flex-1 rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
            />
            <button type='submit' className='rounded-lg bg-neutral-800 text-neutral-200 px-3 py-1.5 text-xs font-medium hover:bg-neutral-700 transition'>Join</button>
          </form>
        </div>
        <nav className='flex-1 overflow-y-auto p-2 space-y-1'>
          {rooms.length === 0 ? (
            <div className='text-xs text-neutral-500 text-center py-8'>No rooms yet.</div>
          ) : (
            rooms.map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedRoomId(r.id)}
                className={`w-full text-left rounded-lg px-3 py-2 text-sm transition ${roomId === r.id ? 'bg-neutral-800 text-neutral-100' : 'text-neutral-400 hover:bg-neutral-900'}`}
              >
                <div className='truncate font-medium'>{r.name}</div>
              </button>
            ))
          )}
        </nav>
      </aside>
      <main className='flex-1 flex flex-col'>
        {!room ? (
          <div className='flex h-full items-center justify-center text-sm text-neutral-500'>
            Select or create a room.
          </div>
        ) : (
          <>
            <header className='px-6 py-4 border-b border-neutral-900'>
              <h1 className='text-base font-medium tracking-tight'>{room.name}</h1>
              <p className='text-[11px] text-neutral-500 truncate mt-1 font-mono'>{room.invite}</p>
            </header>
            <div ref={listRef} className='flex-1 overflow-y-auto px-6 py-4 space-y-2'>
              {roomMessages.length === 0 ? (
                <div className='flex h-full items-center justify-center text-sm text-neutral-500'>No messages yet.</div>
              ) : (
                roomMessages.map(msg => (
                  <div key={msg.id} className='rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3'>
                    <div className='mb-1 flex items-baseline gap-2'>
                      <span className='text-sm font-medium text-neutral-200'>{msg.info.name}</span>
                      <span className='text-xs text-neutral-500'>{new Date(msg.info.at).toLocaleTimeString()}</span>
                    </div>
                    <p className='text-sm text-neutral-100 break-words whitespace-pre-wrap'>{msg.text}</p>
                  </div>
                ))
              )}
            </div>
            <footer className='px-6 py-4 border-t border-neutral-900'>
              <form onSubmit={e => { e.preventDefault(); onSendMessage() }} className='flex gap-2'>
                <input
                  type='text'
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  placeholder='Type a message...'
                  className='flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
                />
                <button
                  type='submit'
                  disabled={!messageInput.trim()}
                  className='rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-30 transition'
                >
                  Send
                </button>
              </form>
            </footer>
          </>
        )}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

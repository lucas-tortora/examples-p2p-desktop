import FramedStream from 'framed-stream'
import ipcPipe from './ipc-pipe.js'
import { useEffect, useState } from 'react'

import HRPC from '../spec/hrpc/index.js'

const pipe = ipcPipe()
const stream = new FramedStream(pipe)
const rpc = new HRPC(stream)
stream.pause()

export default function useWorker () {
  const [rooms, setRooms] = useState([])
  const [messages, setMessages] = useState({})

  useEffect(() => {
    rpc.onRooms((data) => setRooms(data))
    rpc.onMessages((data) => setMessages(prev => ({ ...prev, [data.roomId]: data.messages })))
    stream.resume()
    return () => pipe.end()
  }, [])

  return {
    rooms,
    messages,
    addRoom: (name) => rpc.addRoom(name),
    joinRoom: (invite) => rpc.joinRoom(invite),
    addMessage: (text, roomId) => rpc.addMessage({ text, roomId })
  }
}

import FramedStream from 'framed-stream'
import ipcPipe from './ipc-pipe.js'
import { useEffect, useState } from 'react'

import HRPC from '../spec/hrpc/index.js'

const pipe = ipcPipe()
const stream = new FramedStream(pipe)
const rpc = new HRPC(stream)
stream.pause()

export default function useWorker () {
  const [invite, setInvite] = useState('')
  const [role, setRole] = useState(null)
  const [videos, setVideos] = useState([])
  const [messages, setMessages] = useState([])

  useEffect(() => {
    rpc.onInvite((data) => setInvite(data))
    rpc.onRole((data) => setRole(data))
    rpc.onVideos((data) => setVideos(data))
    rpc.onMessages((data) => setMessages(data))
    stream.resume()
    return () => pipe.end()
  }, [])

  return {
    invite,
    role,
    videos,
    messages,
    addMessage: (message) => rpc.addMessage(message),
    addFragment: (data) => rpc.addFragment({ data })
  }
}

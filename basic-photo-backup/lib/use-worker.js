import FramedStream from 'framed-stream'
import ipcPipe from './ipc-pipe.js'
import { useEffect, useState } from 'react'

import HRPC from '../spec/hrpc/index.js'

const pipe = ipcPipe()
const stream = new FramedStream(pipe)
const rpc = new HRPC(stream)
stream.pause()

export default function useWorker () {
  const [videos, setVideos] = useState([])
  const [messages, setMessages] = useState([])

  useEffect(() => {
    rpc.onVideos((data) => setVideos(data))
    rpc.onMessages((data) => setMessages(data))
    stream.resume()
    return () => pipe.end()
  }, [])

  return {
    videos,
    messages,
    addVideo: (filePath) => rpc.addVideo(filePath),
    addMessage: (message) => rpc.addMessage(message)
  }
}

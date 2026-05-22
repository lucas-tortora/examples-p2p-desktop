import FramedStream from 'framed-stream'
import fs from 'fs'
import { command, flag } from 'paparam'
import path from 'path'

import HRPC from '../spec/hrpc/index.js'
import WorkerTask from './worker-task.js'

const cmd = command('basic-chat-multi-rooms',
  flag('--invite|-i <invite>', 'Room invite'),
  flag('--name|-n <name>', 'Your name'),
  flag('--reset', 'Reset')
)

const storage = path.join(Bare.argv[2], 'corestore')
cmd.parse(Bare.argv.slice(3))
if (cmd.flags.reset) {
  await fs.promises.rm(storage, { recursive: true, force: true })
}

const stream = new FramedStream(Bare.IPC)
const rpc = new HRPC(stream)
stream.pause()

const workerTask = new WorkerTask(rpc, storage, cmd.flags)
await workerTask.ready()
stream.resume()

console.log(`Storage: ${storage}`)
console.log(`Name: ${workerTask.name}`)
console.log(`Account Invite: ${await workerTask.account.getInvite()}`)

Bare.IPC.on('end', () => workerTask.close())

import FramedStream from 'framed-stream'
import fs from 'fs'
import Identity from 'keet-identity-key'
import { command, flag } from 'paparam'
import path from 'path'

import HRPC from '../spec/hrpc/index.js'
import WorkerTask from './worker-task.js'

const cmd = command('basic-chat-identity',
  flag('--invite|-i <invite>', 'Room invite'),
  flag('--name|-n <name>', 'Your name'),
  flag('--mnemonic|-m <mnemonic>', 'Identity mnemonic (24 words)'),
  flag('--reset', 'Reset')
)

const appStorage = Bare.argv[2]
const storage = path.join(appStorage, 'corestore')
cmd.parse(Bare.argv.slice(3))
if (cmd.flags.reset) {
  await fs.promises.rm(storage, { recursive: true, force: true })
}
await fs.promises.mkdir(appStorage, { recursive: true })

let mnemonic = cmd.flags.mnemonic
const mnemonicPath = path.join(appStorage, 'identity-mnemonic.txt')
if (!mnemonic) {
  mnemonic = await fs.promises.readFile(mnemonicPath, 'utf-8').catch((err) => {
    if (err.code !== 'ENOENT') throw err
  })
  mnemonic = mnemonic || Identity.generateMnemonic()
}
await fs.promises.writeFile(mnemonicPath, mnemonic)

const stream = new FramedStream(Bare.IPC)
const rpc = new HRPC(stream)
stream.pause()

const workerTask = new WorkerTask(rpc, storage, mnemonic, cmd.flags)
await workerTask.ready()
stream.resume()

console.log(`Storage: ${storage}`)
console.log(`Name: ${workerTask.name}`)
console.log(`Mnemonic (24 words): ${workerTask.mnemonic}`)
console.log(`Invite: ${await workerTask.room.getInvite()}`)

Bare.IPC.on('end', () => workerTask.close())

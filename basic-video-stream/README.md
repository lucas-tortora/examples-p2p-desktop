# Basic Video Stream

- P2P video sharing app with inline playback (HTTP blob server in worker), running in an Electron desktop shell with embedded `pear-runtime`.

- Stack: holepunch, bare, electron, pear-runtime, corestore, hyperswarm, blind-pairing, hyperdb, hrpc, autobase, hyperblobs, hypercore-blob-server

> **Note:** This example was migrated off the deprecated `pear run` workflow. The app
> is now an Electron app that embeds `pear-runtime` as a library, following the
> [hello-pear-electron](https://github.com/holepunchto/hello-pear-electron) template.

## Usage

```shell
npm i
npm run build

# user1: create room + print invite
npm start -- --storage /tmp/user1 --name user1

# user2: join room (separate terminal)
npm start -- --storage /tmp/user2 --name user2 --invite  yryutwfhpde3t9shfy5co4m4zz7zqja44c1zh9kybcq44ks1z51b4f8onuxxzmo1i6pc6nzxtratggectminxufz8u8sbriitszoa6zt3h
 <invite>
```

Drag-and-drop video files into the window to share them. Each video is served from a
local `hypercore-blob-server` (HTTP, 127.0.0.1) and streamed to peers via Hypercore.

## Build installers

```shell
npm i
npm run build
npm run make
```

## Troubleshoot

```shell
npm start -- --storage /tmp/user1 --name user1 --reset
```

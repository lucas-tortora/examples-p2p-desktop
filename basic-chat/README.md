# Basic Chat

- P2P basic chat app running in an Electron desktop shell with embedded `pear-runtime`.

- Stack: holepunch, bare, electron, pear-runtime, corestore, hyperswarm, blind-pairing, hyperdb, hrpc, autobase

> **Note:** This example was migrated off the deprecated `pear run` workflow. The app
> is now an Electron app that embeds `pear-runtime` as a library, following the
> [hello-pear-electron](https://github.com/holepunchto/hello-pear-electron) template.

## Usage

```shell
npm i
npm run build

# user1: create room + print invite
npm start -- --storage /tmp/user1 --name user1

# user2: join room (in a separate terminal)
npm start -- --storage /tmp/user2 --name user2 --invite <invite>
```

`--storage` is consumed by Electron (PearRuntime storage dir). The remaining flags
(`--name`, `--invite`, `--reset`) are forwarded to the Bare worker.

## Build installers

```shell
npm i
npm run build
npm run make
```

Output lands in `./out/make/`. By default the configured makers are `zip` (all
platforms) and `dmg` (macOS). Extend `forge.config.cjs` if you need other targets.

## Troubleshoot

Use `--reset` to wipe the corestore for a given storage path:

```shell
npm start -- --storage /tmp/user1 --name user1 --reset
```

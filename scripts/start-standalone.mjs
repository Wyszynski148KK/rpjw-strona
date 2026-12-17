import { spawn } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseEnv } from 'node:util'

const projectRoot = resolve(import.meta.dirname, '..')
const standaloneDir = join(projectRoot, '.next', 'standalone')
const serverFile = join(standaloneDir, 'server.js')
const envFiles = ['.env.production.local', '.env.local', '.env.production', '.env']

function readPortArgument(args) {
  const index = args.findIndex((arg) => arg === '-p' || arg === '--port')
  if (index >= 0) return args[index + 1]
  const inline = args.find((arg) => arg.startsWith('--port='))
  return inline?.slice('--port='.length)
}

function loadEnvFiles(env) {
  for (const file of envFiles) {
    const path = join(projectRoot, file)
    if (!existsSync(path)) continue
    for (const [key, value] of Object.entries(parseEnv(readFileSync(path, 'utf8')))) {
      if (env[key] === undefined) env[key] = value
    }
  }
  return env
}

function copyStaticAssets() {
  cpSync(join(projectRoot, 'public'), join(standaloneDir, 'public'), { recursive: true })
  cpSync(join(projectRoot, '.next', 'static'), join(standaloneDir, '.next', 'static'), {
    recursive: true,
  })
}

function clearDataCache() {
  rmSync(join(standaloneDir, '.next', 'cache', 'fetch-cache'), { recursive: true, force: true })
}

if (!existsSync(serverFile)) {
  console.error('Brak .next/standalone/server.js – najpierw uruchom pnpm build.')
  process.exit(1)
}

copyStaticAssets()
clearDataCache()

const env = loadEnvFiles({ ...process.env, NODE_ENV: 'production' })
env.PORT = readPortArgument(process.argv.slice(2)) ?? env.PORT ?? '3000'
env.HOSTNAME = '0.0.0.0'

const server = spawn(process.execPath, [serverFile], {
  env,
  stdio: ['ignore', 'inherit', 'inherit'],
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal))
}

server.on('exit', (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0))
})

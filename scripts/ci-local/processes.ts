import { execFileSync, spawn } from 'node:child_process'
import { createWriteStream, existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { createInterface } from 'node:readline'
import { parseEnv, stripVTControlCharacters } from 'node:util'

import { logsDir, projectRoot, workspaceDir } from './config'
import { decodeAnnotation } from './report'

import type { ChildProcess } from 'node:child_process'

export type CommandResult = { exitCode: number; output: string }

export type RunningCommand = { child: ChildProcess; result: Promise<CommandResult> }

const isWindows = process.platform === 'win32'
const running = new Set<ChildProcess>()

function projectVariableNames(): string[] {
  return ['.env.example', '.env']
    .map((file) => path.join(projectRoot, file))
    .filter((file) => existsSync(file))
    .flatMap((file) => Object.keys(parseEnv(readFileSync(file, 'utf8'))))
}

function cleanEnvironment(stepEnv: Record<string, string>): NodeJS.ProcessEnv {
  const env = { ...process.env }
  for (const name of projectVariableNames()) delete env[name]
  return { ...env, ...stepEnv }
}

export function startCommand(
  command: string,
  env: Record<string, string>,
  logName: string,
): RunningCommand {
  const log = createWriteStream(path.join(logsDir, `${logName}.log`))
  const child = spawn(command, {
    cwd: workspaceDir,
    env: cleanEnvironment(env),
    shell: true,
    detached: !isWindows,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  running.add(child)
  const lines: string[] = []
  const collect = (line: string) => {
    const text = decodeAnnotation(stripVTControlCharacters(line))
    lines.push(text)
    log.write(`${text}\n`)
    console.log(`[${logName}] ${text}`)
  }
  for (const stream of [child.stdout, child.stderr]) {
    createInterface({ input: stream }).on('line', collect)
  }
  const result = new Promise<CommandResult>((resolve) => {
    child.once('error', (error) => collect(error.message))
    child.once('close', (code) => {
      running.delete(child)
      log.end()
      resolve({ exitCode: code ?? 1, output: lines.join('\n') })
    })
  })
  return { child, result }
}

export function stopCommand(child: ChildProcess): void {
  if (!child.pid || child.exitCode !== null) return
  try {
    if (isWindows) execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'])
    else process.kill(-child.pid, 'SIGTERM')
  } catch {
    child.kill()
  }
}

export function stopAllCommands(): void {
  for (const child of running) stopCommand(child)
}

export function resolveBash(): string {
  if (!isWindows) return 'bash'
  const gitExecPath = execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim()
  return path.resolve(gitExecPath, '..', '..', '..', 'bin', 'bash.exe')
}

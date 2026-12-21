import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'

import { logsDir, projectRoot, workspaceDir } from './config'

const preservedEntries = new Set(['node_modules'])
const removeOptions = { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }

function repositoryFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: projectRoot,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter((file) => file && existsSync(path.join(projectRoot, file)))
}

export function prepareWorkspace(): number {
  mkdirSync(workspaceDir, { recursive: true })
  rmSync(logsDir, removeOptions)
  mkdirSync(logsDir, { recursive: true })
  for (const entry of readdirSync(workspaceDir)) {
    if (!preservedEntries.has(entry)) rmSync(path.join(workspaceDir, entry), removeOptions)
  }
  const files = repositoryFiles()
  for (const file of files) cpSync(path.join(projectRoot, file), path.join(workspaceDir, file))
  return files.length
}

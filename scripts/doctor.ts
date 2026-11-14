import { execFileSync } from 'node:child_process'

const requiredMajor = 22
const currentMajor = Number(process.versions.node.split('.')[0])
const checks = [
  {
    name: 'Node.js',
    ok: currentMajor >= requiredMajor,
    detail: process.version,
  },
  {
    name: 'pnpm',
    ok: true,
    detail: execFileSync('pnpm', ['--version'], { encoding: 'utf8' }).trim(),
  },
  {
    name: 'A2UI protocol',
    ok: true,
    detail: '1.0 only',
  },
]

for (const check of checks) {
  console.info(`${check.ok ? '✓' : '✗'} ${check.name}: ${check.detail}`)
}

if (checks.some((check) => !check.ok)) process.exitCode = 1

// Suggests where a project keeps its plan, roadmap, decision records and schema.
//
// These are HINTS, never behaviour: Compass acts only on what compass.config.json says. `init` uses
// them to pre-fill the config, and the lint and `doctor` mention them while a path is unset, so a
// project that grows a plan or a decision folder is told to wire it in. Setting a path to `false`
// says "this project has none" and silences the hint.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { apps as appsOf } from './config.mjs'

export const CANDIDATES = {
  plan: ['PLAN.md', 'docs/PLAN.md', 'docs/planning/PLAN.md', 'DEVPLAN.md', 'docs/DEVPLAN.md', 'TODO.md'],
  roadmap: ['ROADMAP.md', 'docs/ROADMAP.md', 'docs/planning/ROADMAP.md'],
  adr: ['docs/adr/', 'docs/adrs/', 'docs/decisions/', 'docs/architecture/decisions/', 'doc/adr/', 'adr/', 'adrs/', 'decisions/'],
  schema: ['supabase/migrations/', 'prisma/schema.prisma', 'db/migrations/', 'migrations/', 'db/schema.rb', 'drizzle/', 'alembic/versions/'],
}

export const LABELS = { plan: 'plan', roadmap: 'roadmap', adr: 'decision records', schema: 'schema' }

/** The path as it is actually spelled on disk, matching each segment case-insensitively; or null. */
export function actualPath(root, rel) {
  const dir = rel.endsWith('/')
  let current = root
  const out = []
  for (const segment of rel.split('/').filter(Boolean)) {
    let entries
    try {
      entries = readdirSync(current)
    } catch {
      return null
    }
    const hit = entries.find((e) => e === segment) ?? entries.find((e) => e.toLowerCase() === segment.toLowerCase())
    if (!hit) return null
    out.push(hit)
    current = join(current, hit)
  }
  if (!existsSync(current) || statSync(current).isDirectory() !== dir) return null
  return out.join('/') + (dir ? '/' : '')
}

/** { plan?: 'PLAN.md', adr?: 'docs/adr/', … } — the first candidate found for each kind. */
export function discover(root) {
  const found = {}
  for (const [key, list] of Object.entries(CANDIDATES)) {
    for (const candidate of list) {
      const hit = actualPath(root, candidate)
      if (hit) {
        found[key] = hit
        break
      }
    }
  }
  return found
}

// Where a repository with several apps usually keeps them: each folder directly inside is one.
export const APP_PARENTS = ['apps', 'packages', 'services', 'libs']
// An app's own plan, looked for inside its folder.
export const APP_PLAN = ['PLAN.md', 'docs/PLAN.md', 'TODO.md']

/** [{ id, path }] — every folder directly inside apps/, packages/, services/ or libs/. */
export function discoverApps(root) {
  const out = []
  for (const parent of APP_PARENTS) {
    const dir = actualPath(root, parent + '/')
    if (!dir) continue
    for (const entry of readdirSync(join(root, dir)).sort()) {
      if (entry.startsWith('.') || entry === 'node_modules' || !statSync(join(root, dir, entry)).isDirectory()) continue
      out.push({ name: entry.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''), path: `${dir}${entry}/`, parent: dir })
    }
  }
  // Two folders with one name (apps/web, packages/web) get the parent as a prefix.
  const count = new Map()
  for (const a of out) count.set(a.name, (count.get(a.name) ?? 0) + 1)
  return out.filter((a) => a.name).map((a) => ({ id: count.get(a.name) > 1 ? `${a.parent.replace(/\/$/, '')}-${a.name}` : a.name, path: a.path }))
}

/**
 * Hints for what the config leaves unset ('') that discovery can fill. `false` means "none here".
 * Each has a `message`. With apps configured, also an app's plan, and a folder beside the configured
 * apps that the config does not list; a project with no apps is never told about app folders.
 */
export function hints(root, config) {
  const found = discover(root)
  const out = Object.entries(found)
    .filter(([key]) => config.paths[key] === '')
    .map(([key, path]) => ({
      key,
      path,
      label: LABELS[key],
      message: `found \`${path}\` — if it holds this project's ${LABELS[key]}, set paths.${key} to it and run \`compass sync\` (or set it to false)`,
    }))
  const list = Array.isArray(config.apps) ? appsOf(config) : []
  if (!list.length) return out
  for (const app of list) {
    if (app.plan !== '') continue
    const plan = APP_PLAN.map((c) => actualPath(root, app.path + c)).find(Boolean)
    if (plan) out.push({ key: `apps.${app.id}.plan`, path: plan, label: `plan of ${app.id}`, message: `found \`${plan}\` — if it holds the plan of ${app.id}, set its "plan" in apps and run \`compass sync\` (or set it to false)` })
  }
  const known = new Set(list.map((a) => a.path.toLowerCase()))
  const parents = new Set(list.map((a) => a.path.replace(/[^/]+\/$/, '').toLowerCase()))
  for (const d of discoverApps(root)) {
    if (known.has(d.path.toLowerCase()) || !parents.has(d.path.replace(/[^/]+\/$/, '').toLowerCase())) continue
    out.push({ key: 'apps', path: d.path, label: 'app', message: `found \`${d.path}\` beside the configured apps — if it is an app or a shared package, add it to apps and run \`compass init\`` })
  }
  return out
}

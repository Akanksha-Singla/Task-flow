// Copies the committed seed file over the working database that JSON Server mutates.
// The seed is written as if "today" were SEED_DAY. We shift every date by the same number of days so that
// "overdue" and "due this week" always look realistic, however long after Day 6 you run the demo.
import { readFileSync, writeFileSync } from 'node:fs'

const SEED_DAY = '2026-12-19'
const DAY_MS = 86_400_000

const toDay = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
const seedDay = Date.parse(`${SEED_DAY}T00:00:00Z`)
const shiftDays = Math.round((toDay(new Date()) - seedDay) / DAY_MS)

/** "2026-12-14" or "2026-12-14T09:00:00Z" -> same value moved by shiftDays. Anything else is left alone. */
function shiftDate(value) {
  const match = /^(\d{4}-\d{2}-\d{2})(T.*)?$/.exec(value)
  if (!match) return value
  const moved = new Date(Date.parse(`${match[1]}T00:00:00Z`) + shiftDays * DAY_MS).toISOString().slice(0, 10)
  return moved + (match[2] ?? '')
}

function shiftAll(node) {
  if (typeof node === 'string') return shiftDate(node)
  if (Array.isArray(node)) return node.map(shiftAll)
  if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, shiftAll(value)]))
  return node
}

const seed = JSON.parse(readFileSync('mock/db.seed.json', 'utf8'))
writeFileSync('mock/db.json', JSON.stringify(shiftAll(seed), null, 2))
console.log(`mock/db.json reset from mock/db.seed.json (dates moved by ${shiftDays} days)`)

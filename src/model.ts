export const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const
export type Meal = (typeof meals)[number]
export type Nutrition = { kcal: number; protein: number; carbs: number; fat: number }
export type Food = Nutrition & {
  id: string
  name: string
  unit: string
  barcode?: string
  photo?: string
  ingredients?: Ingredient[]
  yield?: number
}
export type Ingredient = Nutrition & { name: string; unit: string; qty: number }
export type Log = { id: string; food: Food; date: string; meal: Meal; qty: number; photo?: string }
export type CheckIn = { date: string; weight?: number; photo?: string }
export type Data = {
  goals: Nutrition & { weight?: number }
  foods: Food[]
  logs: Log[]
  checks: CheckIn[]
  times: string[]
  onboarded: boolean
}
export const initial: Data = {
  goals: { kcal: 2000, protein: 100, carbs: 250, fat: 67 },
  foods: [],
  logs: [],
  checks: [],
  times: [],
  onboarded: false,
}
export const zero = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
export const nutrients = Object.keys(zero) as (keyof Nutrition)[]
export const names = { kcal: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat' }
export const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2)
export const pad = (x: number) => String(x).padStart(2, '0')
export const day = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
export const dateObj = (date: string) => new Date(date + 'T12:00:00')
export function shift(date: string, delta: number) {
  const d = dateObj(date)
  d.setDate(d.getDate() + delta)
  return day(d)
}
export const pretty = (date: string) =>
  dateObj(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const num = (s: string) => (s.trim() ? Number(s.replace(',', '.')) : NaN)
export const valid = (n: number, max = 99999) => n > 0 && n <= max
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US')
export function total(items: { food: Nutrition; qty: number }[], portions = 1) {
  const result = { ...zero }
  for (const { food, qty } of items)
    for (const k of nutrients) result[k] += (food[k] * qty) / portions
  return result
}
export function streak(dates: string[], today: string) {
  const days = new Set(dates)
  let d = days.has(today) ? today : shift(today, -1),
    count = 0
  while (days.has(d)) {
    count++
    d = shift(d, -1)
  }
  return count
}
export function rewards(data: Data, today: string) {
  const logs = data.logs.filter((l) => l.date <= today)
  const checks = data.checks.filter((c) => c.date <= today)
  return {
    food: streak(
      logs.map((l) => l.date),
      today,
    ),
    progress: streak(
      checks.map((c) => c.date),
      today,
    ),
    points:
      logs.length * 10 + checks.reduce((n, c) => n + (c.weight ? 15 : 0) + (c.photo ? 15 : 0), 0),
  }
}
export function parseFood(row: string, branded = false): Food {
  const [code, name, u, kcal, protein, carbs, fat] = row.split('\t')
  return {
    id: (branded ? 'upc' : 'usda') + code,
    name,
    unit: '100 ' + u,
    barcode: branded ? code : undefined,
    kcal: +kcal,
    protein: +protein,
    carbs: +carbs,
    fat: +fat,
  }
}
export const normalize = (code: string) => code.trim().replace(/^0+/, '')
export function findBarcode(chunk: string, code: string) {
  const row = chunk.split('\n').find((r) => r.startsWith(normalize(code) + '\t'))
  if (row) return { ...parseFood(row, true), barcode: code }
}
export function nextTimes(times: string[], hours: string, minutes: string) {
  if (!/^\d{1,2}$/.test(hours) || !/^\d{1,2}$/.test(minutes) || +hours > 23 || +minutes > 59) return
  return [...new Set([...times, pad(+hours) + ':' + pad(+minutes)])].sort()
}

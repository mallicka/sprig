import { createContext, useContext } from 'react'
import type { Data, Food, Log, Meal } from './model'
export type Tab = 'Diary' | 'Library' | 'Progress' | 'Settings'
export type Page =
  | { kind: 'goals' | 'reminders' | 'check' | 'calendar' | 'privacy' }
  | { kind: 'search' | 'scan'; meal: Meal }
  | { kind: 'log'; food: Food; meal: Meal; entry?: Log }
  | { kind: 'create'; food?: Food; recipe?: boolean; barcode?: string; meal?: Meal }
export const Context = createContext<{
  drafts: Set<string>
  data: Data
  update: (change: Partial<Data>) => void
  today: string
  date: string
  setDate: (date: string) => void
  go: (p: Page) => void
  back: () => void
  home: (tab?: Tab) => void
}>(null!)
export const useDiary = () => useContext(Context)

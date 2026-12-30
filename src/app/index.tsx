import { Privacy } from '../privacy'
import { useEffect, useState, useRef } from 'react'
import {
  AppState,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Context, type Page, type Tab } from '../state'
import { day, initial, type Data } from '../model'
import { load, save, watch, release } from '../local'
import { Welcome, Goals } from '../onboarding'
import { T, red } from '../ui'
import { Calendar } from '../calendar'
import { Dashboard } from '../dashboard'
import { SearchPage, LogPage, CreatePage } from '../food'
import { Scanner } from '../scanner'
import { CheckPage, Reminders } from '../progress'

function photos(d: Data) {
  return new Set(
    [
      ...d.foods.map((f) => f.photo),
      ...d.checks.map((c) => c.photo),
      ...d.logs.flatMap((l) => [l.photo, l.food.photo]),
    ].filter((p): p is string => !!p),
  )
}
export default function App() {
  const [data, set] = useState<Data>(initial),
    [ready, start] = useState(false),
    [error, show] = useState('')
  const [today, now] = useState(() => day()),
    [date, setDate] = useState(today)
  const [tab, select] = useState<Tab>('Diary'),
    [stack, navigate] = useState<Page[]>([])
  const page = stack[stack.length - 1]
  const back = () => navigate((s) => s.slice(0, -1))
  const home = (t?: Tab) => {
    if (t) select(t)
    navigate([])
  }
  const drafts = useRef(new Set<string>()).current
  const previous = useRef(initial),
    queue = useRef(Promise.resolve())
  useEffect(() => {
    load()
      .then((s) => {
        if (s) {
          const saved = JSON.parse(s)
          previous.current = saved
          set(saved)
        }
        start(true)
      })
      .catch(() => show('Could not open the local diary. Check storage permissions and reload.'))
  }, [])
  useEffect(() => {
    if (!ready || data === previous.current) return
    const old = previous.current
    previous.current = data
    queue.current = queue.current
      .then(async () => {
        await save(JSON.stringify(data))
        show('')
        const keep = photos(data)
        for (const name of photos(old)) if (!keep.has(name)) await release(name)
      })
      .catch(() => show('Could not save changes. Check available device storage.'))
  }, [data, ready])
  // A photo can be replaced or discarded without ever reaching a saved entry.
  useEffect(() => {
    const keep = photos(previous.current)
    for (const name of drafts) {
      if (!keep.has(name))
        Promise.resolve()
          .then(() => release(name))
          .catch(() => show('Could not remove a discarded photo.'))
    }
    drafts.clear()
  }, [page, tab, drafts])
  useEffect(() => watch(data.times), [data.times])
  useEffect(() => {
    const refresh = () => {
      const d = day()
      if (d !== today) {
        now(d)
        if (!page && date === today) setDate(d)
      }
    }
    const sub = AppState.addEventListener('change', refresh),
      timer = setInterval(refresh, 30000)
    const btn = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page) {
        back()
        return true
      }
      if (tab !== 'Diary') {
        home('Diary')
        return true
      }
      return false
    })
    return () => {
      clearInterval(timer)
      sub.remove()
      btn.remove()
    }
  }, [today, page, date, tab])
  function content() {
    if (!ready) return error ? null : <ActivityIndicator style={{ flex: 1 }} />
    if (!page) return data.onboarded ? <Dashboard tab={tab} /> : <Welcome />
    switch (page.kind) {
      case 'privacy':
        return <Privacy />
      case 'goals':
        return <Goals />
      case 'calendar':
        return <Calendar />
      case 'check':
        return <CheckPage />
      case 'reminders':
        return <Reminders />
      case 'search':
        return <SearchPage meal={page.meal} />
      case 'scan':
        return <Scanner meal={page.meal} />
      case 'log':
        return <LogPage {...page} />
      case 'create':
        return <CreatePage {...page} />
    }
  }
  return (
    <Context.Provider
      value={{
        drafts,
        data,
        update: (change) => set((d) => ({ ...d, ...change })),
        date,
        today,
        setDate,
        go: (p) => navigate((s) => [...s, p]),
        back,
        home,
      }}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fcfbf5' }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {!!error && (
            <T tone={red} style={{ padding: 16 }}>
              {error}
            </T>
          )}
          <View key={page?.kind || tab} className="flex-1">
            {content()}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Context.Provider>
  )
}

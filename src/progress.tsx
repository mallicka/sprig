import { useState } from 'react'
import { View, Platform } from 'react-native'
import {
  Bell,
  Plus,
  X,
  Check,
  Flame,
  Trophy,
  ChevronRight,
  Scale,
  CalendarCheck,
} from 'lucide-react-native'
import Svg, { Polyline, Circle } from 'react-native-svg'
import { DateRow } from './calendar'
import { useDiary } from './state'
import { nextTimes, rewards, pretty, num, valid, type CheckIn } from './model'
import { schedule } from './local'
import {
  Card,
  Row,
  Frame,
  Tap,
  Round,
  T,
  Button,
  green,
  dim,
  ErrorLine,
  Field,
  PhotoField,
  Delete,
  Photo,
} from './ui'

export function CheckPage() {
  const { data, date, update, home } = useDiary()
  const entry = data.checks.find((c) => c.date === date)
  const [weight, set] = useState(entry?.weight ? String(entry.weight) : ''),
    [photo, choose] = useState(entry?.photo),
    [error, show] = useState('')
  const rest = data.checks.filter((c) => c.date !== date)
  function save() {
    if (!weight && !photo) return show('Add your weight, a photo, or both.')
    if (weight && !valid(num(weight), 1000)) return show('Enter a positive weight in kilograms.')
    update({ checks: [{ date, weight: weight ? num(weight) : undefined, photo }, ...rest] })
    home('Progress')
  }
  return (
    <Frame title="Daily check-in">
      <T weight="heavy" size={26}>
        {pretty(date)}
      </T>
      <Card>
        <Scale color={green} />
        <Field label="Weight (kg)" number placeholder="Optional" value={weight} set={set} />
      </Card>
      <Card>
        <T weight="bold" size={18}>
          Progress photo
        </T>
        <PhotoField value={photo} set={choose} />
      </Card>
      <T tone={dim}>Earn 15 points for logging weight and 15 for a photo each day.</T>
      <ErrorLine message={error} />
      <Button title="Save check-in" icon={Check} onPress={save} />
      {entry && (
        <Delete
          title="Delete check-in"
          run={() => {
            update({ checks: rest })
            home('Progress')
          }}
        />
      )}
    </Frame>
  )
}

function Graph({ items }: { items: CheckIn[] }) {
  const weights = items.map((c) => c.weight!)
  const min = Math.min(...weights),
    max = Math.max(...weights)
  const points = weights.map((v, i) => [
    7 + (286 * i) / (weights.length - 1),
    max === min ? 45 : 82 - (72 * (v - min)) / (max - min),
  ])
  return (
    <View className="gap-2">
      <Svg viewBox="0 0 300 92" width="100%" height={118}>
        <Polyline
          stroke={green}
          strokeWidth={3}
          fill="none"
          points={points.map((p) => p.join(',')).join(' ')}
        />
        {points.map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={4} stroke={green} strokeWidth={2} fill="white" />
        ))}
      </Svg>
      <Row>
        <T size={13} tone={dim}>
          {weights[0]} kg · {pretty(items[0].date)}
        </T>
        <T size={13} tone={dim}>
          {weights.at(-1)} kg · {pretty(items.at(-1)!.date)}
        </T>
      </Row>
    </View>
  )
}
export function Progress() {
  const { data, today, date, go, setDate } = useDiary()
  const stats = rewards(data, today)
  const history = [...data.checks].sort((a, b) => b.date.localeCompare(a.date))
  const weights = history
    .filter((c) => c.weight)
    .slice(0, 14)
    .reverse()
  const current = history.find((c) => c.date === date)
  return (
    <>
      <T weight="heavy" size={33}>
        Progress
      </T>
      <Card style={{ backgroundColor: '#ffefc9', borderColor: '#f5e6bc' }}>
        <Row>
          <Row>
            <Trophy color="#914619" size={24} />
            <T size={23} weight="heavy">
              {stats.points} points
            </T>
          </Row>
          <Flame size={29} color="#b64612" fill="#ff924a" />
        </Row>
        <Row>
          {[stats.food, stats.progress].map((n, i) => (
            <View key={i} className="flex-1 gap-1">
              <T size={16} weight="bold">
                {n} day{n === 1 ? '' : 's'}
              </T>
              <T size={13}>{i ? 'Check-in streak' : 'Meal streak'}</T>
            </View>
          ))}
        </Row>
        <T tone="#744d23" size={13}>
          +10 per food · +15 per weigh-in · +15 per photo
        </T>
      </Card>
      <DateRow />
      <Card>
        <Row>
          <View className="flex-1 gap-1">
            <T weight="bold" size={19}>
              {current?.weight
                ? current.weight + ' kg'
                : current
                  ? 'Photo added'
                  : 'Daily check-in'}
            </T>
            <T tone={dim}>{pretty(date)}</T>
          </View>
          {current?.photo && <Photo name={current.photo} />}
        </Row>
        <Button
          title={current ? 'Edit check-in' : 'Add check-in'}
          icon={current ? CalendarCheck : Plus}
          onPress={() => go({ kind: 'check' })}
        />
      </Card>
      <Card>
        <T weight="bold" size={20}>
          Weight trend
        </T>
        {data.goals.weight && <T tone={dim}>Goal · {data.goals.weight} kg</T>}
        {weights.length > 1 ? (
          <Graph items={weights} />
        ) : (
          <T tone={dim}>Log your weight on two days to see your trend.</T>
        )}
      </Card>
      {!!history.length && (
        <>
          <T weight="heavy" size={22}>
            Check-in history
          </T>
          <Card>
            {history.map((c) => (
              <Tap
                key={c.date}
                run={() => {
                  setDate(c.date)
                  go({ kind: 'check' })
                }}
              >
                <Row>
                  {c.photo && <Photo name={c.photo} />}
                  <View className="flex-1">
                    <T weight="bold">{pretty(c.date)}</T>
                    <T tone={dim}>{c.weight ? c.weight + ' kg' : 'Photo only'}</T>
                  </View>
                  <ChevronRight color={dim} size={20} />
                </Row>
              </Tap>
            ))}
          </Card>
        </>
      )}
    </>
  )
}

export function Reminders() {
  const { data, update, home } = useDiary()
  const [times, set] = useState(data.times),
    [hours, h] = useState('08'),
    [minutes, m] = useState('00'),
    [error, show] = useState(''),
    [busy, wait] = useState(false)
  function add() {
    const next = nextTimes(times, hours, minutes)
    if (!next) return show('Enter a time from 00:00 to 23:59.')
    if (next.length === times.length) return show('That reminder already exists.')
    if (next.length > 60) return show('You can set up to 60 reminders.')
    set(next)
    show('')
  }
  async function submit() {
    wait(true)
    try {
      await schedule(times)
      update({ times })
      home('Settings')
    } catch (e) {
      show(e instanceof Error ? e.message : 'Unable to schedule reminders.')
      wait(false)
    }
  }
  return (
    <Frame title="Meal reminders">
      <Card>
        <Bell color={green} size={29} />
        <T weight="heavy" size={24}>
          A daily nudge
        </T>
        <T tone={dim}>
          Add as many times as you need in 24-hour format. Remove all times to turn reminders off.
        </T>
        {Platform.OS === 'web' && (
          <T tone={dim} size={14}>
            Browser reminders only work with this tab open. Use the mobile app for background
            reminders.
          </T>
        )}
        <Row>
          <View className="flex-1">
            <Field label="Hour" value={hours} set={h} keyboardType="number-pad" maxLength={2} />
          </View>
          <View className="flex-1">
            <Field label="Minute" value={minutes} set={m} keyboardType="number-pad" maxLength={2} />
          </View>
        </Row>
        <Button light title="Add time" icon={Plus} onPress={add} />
      </Card>
      {!!times.length && (
        <Card>
          {times.map((t) => (
            <Row key={t}>
              <T weight="bold" size={20}>
                {t}
              </T>
              <Round icon={X} label={'Remove ' + t} run={() => set(times.filter((s) => s !== t))} />
            </Row>
          ))}
        </Card>
      )}
      <ErrorLine message={error} />
      <Button title="Save reminders" disabled={busy} icon={Check} onPress={submit} />
    </Frame>
  )
}

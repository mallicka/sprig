import { useState } from 'react'
import { View } from 'react-native'
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react-native'
import { useDiary } from './state'
import { dim, ink, green, Round, Tap, T, Row, Frame } from './ui'
import { shift, dateObj, pretty } from './model'
export function DateRow() {
  const { date, today, setDate, go } = useDiary()
  return (
    <Row>
      <Tap run={() => go({ kind: 'calendar' })}>
        <Row style={{ gap: 6 }}>
          <T weight="heavy" size={date === today ? 34 : 24}>
            {date === today ? 'Today' : pretty(date)}
          </T>
          <ChevronDown size={20} color={ink} />
        </Row>
      </Tap>
      <Row style={{ gap: 7 }}>
        <Round
          run={() => setDate(shift(date, -1))}
          icon={ChevronLeft}
          label="Previous day"
          bg="#edeee6"
        />
        <Round
          run={() => setDate(shift(date, 1))}
          disabled={date >= today}
          icon={ChevronRight}
          label="Next day"
          bg="#edeee6"
        />
      </Row>
    </Row>
  )
}
export function Calendar() {
  const { today, date, data, back, setDate } = useDiary()
  const [month, set] = useState(date.slice(0, 7) + '-01')
  function select(d: string) {
    setDate(d)
    back()
  }
  const start = shift(month, -dateObj(month).getDay())
  return (
    <Frame title="Choose a day">
      <Row>
        <Round
          icon={ChevronLeft}
          run={() => set(shift(month, -1).slice(0, 7) + '-01')}
          label="Previous month"
        />
        <T weight="bold" size={20}>
          {dateObj(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </T>
        <Round
          disabled={month.slice(0, 7) === today.slice(0, 7)}
          icon={ChevronRight}
          run={() => set(shift(month, 32).slice(0, 7) + '-01')}
          label="Next month"
        />
      </Row>
      <View className="flex-row flex-wrap">
        {'SMTWTFS'.split('').map((w, i) => (
          <T key={i} style={{ width: '14.28%', textAlign: 'center', marginBottom: 14 }} tone={dim}>
            {w}
          </T>
        ))}
        {Array.from({ length: 42 }, (_, i) => shift(start, i)).map((d) => {
          const active = d === date,
            has = data.logs.some((l) => l.date === d) || data.checks.some((c) => c.date === d)
          return (
            <Tap
              key={d}
              run={() => select(d)}
              label={d}
              disabled={d > today}
              style={{
                width: '14.28%',
                height: 48,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 20,
                backgroundColor: active ? green : 'transparent',
              }}
            >
              <T
                weight="bold"
                tone={active ? 'white' : d.slice(0, 7) === month.slice(0, 7) ? ink : dim}
              >
                {dateObj(d).getDate()}
              </T>
              {has && (
                <View
                  style={{ height: 5, width: 5, backgroundColor: '#f49750', borderRadius: 5 }}
                />
              )}
            </Tap>
          )
        })}
      </View>
      <Tap run={() => select(today)}>
        <T tone={green} weight="bold" style={{ textAlign: 'center' }}>
          Go to today
        </T>
      </Tap>
    </Frame>
  )
}

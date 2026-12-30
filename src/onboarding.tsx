import { View, Image, ScrollView, useWindowDimensions } from 'react-native'
import { useState } from 'react'
import { MotiView } from 'moti'
import {
  ArrowRight,
  ScanBarcode,
  ChartNoAxesCombined,
  Flame,
  LockKeyhole,
  Target,
  Check,
} from 'lucide-react-native'
import { useDiary } from './state'
import { T, Brand, Button, Row, Tap, green, ink, dim, Frame, Field, ErrorLine, Card } from './ui'
import { names, nutrients, num, valid } from './model'

export function Welcome() {
  const { go, update } = useDiary()
  const { width, height } = useWindowDimensions()
  const wide = width >= 850
  const hero = wide ? Math.min(width * 0.425, 510) : Math.min(width * 0.78, height * 0.355, 365)
  const features = [
    [ScanBarcode, 'Log food in seconds', '#ddefcd'],
    [ChartNoAxesCombined, 'Track your goals and progress', '#dfe7fc'],
    [Flame, 'Build streaks and earn points', '#ffe1c7'],
  ] as const
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: wide ? 54 : 24,
        paddingVertical: wide ? 36 : 20,
      }}
    >
      <View className="self-center w-full flex-1" style={{ maxWidth: 1110 }}>
        <Row>
          <Brand />
          <Tap run={() => update({ onboarded: true })} style={{ padding: 9 }}>
            <T weight="bold" size={16} tone={dim}>
              Skip
            </T>
          </Tap>
        </Row>
        <View
          className="items-center justify-center"
          style={{
            flexGrow: 1,
            flexDirection: wide ? 'row' : 'column',
            gap: wide ? width * 0.055 : 8,
            paddingVertical: wide ? 42 : 12,
          }}
        >
          <MotiView
            from={{ opacity: 0, scale: 0.91, rotate: '-5deg' }}
            animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
          >
            <Image
              accessibilityLabel="Sprig, a smiling pear in running shoes"
              source={require('../assets/hero.png')}
              style={{ width: hero, height: hero * 0.875 }}
            />
          </MotiView>
          <View style={{ width: wide ? '45%' : '100%', maxWidth: 460, gap: wide ? 32 : 23 }}>
            <T
              weight="heavy"
              size={wide ? Math.min(55, width * 0.047) : Math.min(width * 0.098, 45)}
              style={{ textAlign: wide ? 'left' : 'center', letterSpacing: wide ? -2.7 : -1.55 }}
            >
              Healthy habits,{'\n'}
              <T
                weight="heavy"
                tone={green}
                size={wide ? Math.min(55, width * 0.047) : Math.min(width * 0.098, 45)}
                style={{ letterSpacing: wide ? -2.7 : -1.55 }}
              >
                one bite at a time.
              </T>
            </T>
            <View className="gap-3" style={{ alignSelf: wide ? 'flex-start' : 'center' }}>
              {features.map(([Icon, title, bg], i) => (
                <MotiView
                  delay={i * 65}
                  key={title}
                  from={{ opacity: 0, translateY: 8 }}
                  animate={{ opacity: 1, translateY: 0 }}
                >
                  <Row style={{ justifyContent: 'flex-start', gap: 14 }}>
                    <View
                      className="items-center justify-center rounded-2xl"
                      style={{ width: 44, height: 44, backgroundColor: bg }}
                    >
                      <Icon size={22} strokeWidth={2.1} color={ink} />
                    </View>
                    <T weight="bold" size={wide ? 18 : width < 360 ? 14 : 16}>
                      {title}
                    </T>
                  </Row>
                </MotiView>
              ))}
            </View>
            <View className="gap-4">
              <Button
                title="Get started"
                icon={ArrowRight}
                end
                onPress={() => go({ kind: 'goals' })}
              />
              <Row style={{ justifyContent: 'center', gap: 7 }}>
                <LockKeyhole size={14} color={dim} />
                <T tone={dim} size={13}>
                  Your data stays on this device
                </T>
              </Row>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export function Goals() {
  const { data, update, home } = useDiary()
  const [values, set] = useState({
    kcal: String(data.goals.kcal),
    protein: String(data.goals.protein),
    carbs: String(data.goals.carbs),
    fat: String(data.goals.fat),
    weight: String(data.goals.weight || ''),
  })
  const [error, show] = useState('')
  const field = (key: keyof typeof values, label: string) => (
    <Field label={label} number value={values[key]} set={(v) => set({ ...values, [key]: v })} />
  )
  function submit() {
    const goals = {
      kcal: num(values.kcal),
      protein: num(values.protein),
      carbs: num(values.carbs),
      fat: num(values.fat),
      weight: values.weight ? num(values.weight) : undefined,
    }
    if (
      !nutrients.every((k) => valid(goals[k], k === 'kcal' ? 20000 : 3000)) ||
      (goals.weight !== undefined && !valid(goals.weight, 1000))
    )
      return show('Enter a positive target for each goal or leave weight blank.')
    update({ goals, onboarded: true })
    home(data.onboarded ? 'Settings' : 'Diary')
  }
  return (
    <Frame title={data.onboarded ? 'Daily goals' : 'Your goals'}>
      <Card style={{ backgroundColor: '#eef5de' }}>
        <Target color={green} size={34} />
        <T weight="heavy" size={28}>
          Set your daily targets
        </T>
        <T tone={dim}>
          Start with your own nutrition plan. These example targets are editable anytime.
        </T>
      </Card>
      {field('kcal', 'Daily calories (kcal)')}
      <Row>
        {nutrients.slice(1).map((k) => (
          <View style={{ flex: 1 }} key={k}>
            {field(k, names[k] + ' (g)')}
          </View>
        ))}
      </Row>
      {field('weight', 'Goal weight (kg, optional)')}
      <ErrorLine message={error} />
      <Button
        title={data.onboarded ? 'Save goals' : 'Start my diary'}
        icon={Check}
        onPress={submit}
      />
    </Frame>
  )
}

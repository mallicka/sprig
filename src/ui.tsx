import { useState, useEffect, useRef, type ReactNode } from 'react'
import {
  View,
  Text,
  Pressable,
  TextInput,
  Image,
  ScrollView,
  type TextStyle,
  type ViewStyle,
  type TextInputProps,
} from 'react-native'
import { MotiView } from 'moti'
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Trash2,
  X,
  Leaf,
  type LucideIcon,
} from 'lucide-react-native'
import { pick, photoUri, release } from './local'
import { useDiary } from './state'
import { type Food, fmt } from './model'

export const ink = '#182f25',
  green = '#126345',
  dim = '#647169',
  mint = '#e5f3dc',
  line = '#e3e7dd',
  red = '#b63c27',
  paper = '#fcfbf5'
export const colors = ['#f9b35c', '#9cca8f', '#aebaf3']
export function T({
  children,
  size = 15,
  tone = ink,
  weight = 'medium',
  style,
  lines,
}: {
  children: ReactNode
  size?: number
  tone?: string
  weight?: 'regular' | 'medium' | 'bold' | 'heavy'
  style?: TextStyle
  lines?: number
}) {
  return (
    <Text
      numberOfLines={lines}
      style={[
        {
          fontFamily: weight,
          color: tone,
          fontSize: size,
          letterSpacing: size >= 22 ? -size * 0.043 : -0.15,
          lineHeight: Math.round(size * (size > 26 ? 1.1 : 1.35)),
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
export function Fade({ children }: { children: ReactNode }) {
  return (
    <MotiView from={{ opacity: 0, translateY: 9 }} animate={{ opacity: 1, translateY: 0 }}>
      {children}
    </MotiView>
  )
}
export function Button({
  title,
  onPress,
  icon: Icon,
  end,
  light,
  disabled,
}: {
  title: string
  onPress: () => void
  icon?: LucideIcon
  end?: boolean
  light?: boolean
  disabled?: boolean
}) {
  const color = light ? green : '#fff'
  const icon = Icon && <Icon color={color} size={21} strokeWidth={2.3} />
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="items-center justify-center flex-row gap-2 rounded-full"
      style={({ pressed }) => ({
        height: 56,
        backgroundColor: light ? mint : green,
        opacity: disabled ? 0.48 : pressed ? 0.75 : 1,
      })}
    >
      {!end && icon}
      <T weight="bold" tone={color} size={17}>
        {title}
      </T>
      {end && icon}
    </Pressable>
  )
}
export function Tap({
  run,
  children,
  style,
  label,
  disabled,
}: {
  run: () => void
  children: ReactNode
  style?: ViewStyle
  label?: string
  disabled?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={3}
      onPress={run}
      style={({ pressed }) => [style, { opacity: disabled ? 0.3 : pressed ? 0.58 : 1 }]}
    >
      {children}
    </Pressable>
  )
}
export function Round({
  icon: Icon,
  run,
  label,
  bg = mint,
  color = green,
  disabled,
}: {
  icon: LucideIcon
  run: () => void
  label: string
  bg?: string
  color?: string
  disabled?: boolean
}) {
  return (
    <Tap
      label={label}
      run={run}
      disabled={disabled}
      style={{
        backgroundColor: bg,
        width: 40,
        height: 40,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon size={21} color={color} />
    </Tap>
  )
}
export function Brand() {
  return (
    <View className="flex-row items-center gap-1">
      <Leaf size={29} color={green} strokeWidth={2.6} fill="#b4de62" />
      <T size={33} weight="heavy" tone={green} style={{ letterSpacing: -2 }}>
        sprig
      </T>
    </View>
  )
}
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <View className="rounded-3xl bg-white border border-line p-5 gap-4" style={style}>
      {children}
    </View>
  )
}
export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <View className="flex-row items-center justify-between gap-3" style={style}>
      {children}
    </View>
  )
}
export function Field({
  label,
  value,
  set,
  number,
  placeholder,
  ...props
}: {
  label: string
  value: string
  set: (v: string) => void
  number?: boolean
  placeholder?: string
} & TextInputProps) {
  return (
    <View className="gap-2" style={{ flexGrow: 1, flexShrink: 1, minWidth: 0 }}>
      {label && (
        <T size={14} weight="bold">
          {label}
        </T>
      )}
      <TextInput
        accessibilityLabel={label || placeholder}
        className="rounded-2xl border border-line bg-white px-4 text-ink"
        style={{ height: 52, fontFamily: 'medium', fontSize: 16 }}
        value={value}
        onChangeText={set}
        keyboardType={number ? 'decimal-pad' : 'default'}
        placeholder={placeholder}
        placeholderTextColor="#788279"
        {...props}
      />
    </View>
  )
}
export function ErrorLine({ message }: { message?: string }) {
  return message ? <T tone={red}>{message}</T> : null
}
export function Frame({
  title,
  children,
  right,
  onBack,
}: {
  title: string
  children: ReactNode
  right?: ReactNode
  onBack?: () => void
}) {
  const { back } = useDiary()
  return (
    <View className="flex-1 self-center w-full" style={{ maxWidth: 570 }}>
      <Row style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <Round label="Back" icon={ArrowLeft} run={onBack || back} bg="#eeefe7" />
        <T weight="heavy" size={21}>
          {title}
        </T>
        {right || <View style={{ width: 40 }} />}
      </Row>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 10, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <Fade>
          <View className="gap-5">{children}</View>
        </Fade>
      </ScrollView>
    </View>
  )
}
export function Menu({
  icon: Icon,
  title,
  detail,
  run,
  bg = mint,
}: {
  icon: LucideIcon
  title: string
  detail: string
  run: () => void
  bg?: string
}) {
  return (
    <Tap run={run}>
      <Row>
        <View
          className="rounded-2xl items-center justify-center"
          style={{ backgroundColor: bg, width: 46, height: 46 }}
        >
          <Icon color={ink} size={22} />
        </View>
        <View className="flex-1 gap-1">
          <T weight="bold" size={17}>
            {title}
          </T>
          <T tone={dim} size={14}>
            {detail}
          </T>
        </View>
        <ChevronRight color={dim} size={19} />
      </Row>
    </Tap>
  )
}
export function Delete({ run, title }: { run: () => void; title: string }) {
  const [confirm, ask] = useState(false)
  if (confirm)
    return (
      <Card>
        <T weight="bold">{title}?</T>
        <Row>
          <Tap run={() => ask(false)}>
            <T>Cancel</T>
          </Tap>
          <Tap run={run}>
            <T tone={red} weight="bold">
              Yes, delete
            </T>
          </Tap>
        </Row>
      </Card>
    )
  return (
    <Tap run={() => ask(true)}>
      <Row style={{ justifyContent: 'center', paddingVertical: 10 }}>
        <Trash2 size={18} color={red} />
        <T tone={red} weight="bold">
          {title}
        </T>
      </Row>
    </Tap>
  )
}
export function Photo({ name, large = false }: { name: string; large?: boolean }) {
  const [uri, set] = useState<string>()
  useEffect(() => {
    let live = true
    photoUri(name)
      .then((u) => {
        if (live) set(u)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [name])
  return (
    <Image
      source={uri ? { uri } : undefined}
      resizeMode={large ? 'contain' : 'cover'}
      style={{
        width: large ? '100%' : 52,
        height: large ? 290 : 52,
        borderRadius: 15,
        backgroundColor: '#edf1e8',
      }}
    />
  )
}
export function PhotoField({ value, set }: { value?: string; set: (name?: string) => void }) {
  const [error, show] = useState('')
  const { drafts } = useDiary()
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  return (
    <View className="gap-3">
      {value && <Photo name={value} large />}
      <Row>
        <Tap
          run={async () => {
            try {
              const name = await pick()
              if (name) {
                if (!active.current) {
                  await release(name)
                  return
                }
                drafts.add(name)
                set(name)
                show('')
              }
            } catch {
              show('Could not open that photo. Try another image.')
            }
          }}
        >
          <Row>
            <Camera color={green} size={22} />
            <T weight="bold" tone={green}>
              {value ? 'Change photo' : 'Add photo'}
            </T>
          </Row>
        </Tap>
        {value && <Round label="Remove photo" icon={X} run={() => set(undefined)} />}
      </Row>
      <ErrorLine message={error} />
    </View>
  )
}
export function FoodRow({ food, run, right }: { food: Food; run: () => void; right?: ReactNode }) {
  return (
    <Tap run={run}>
      <Row style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: line }}>
        {food.photo && <Photo name={food.photo} />}
        <View className="flex-1 gap-1">
          <T lines={2} weight="bold" size={16}>
            {food.name}
          </T>
          <T size={14} tone={dim}>
            {food.unit} · {fmt(food.kcal)} kcal
          </T>
        </View>
        {right || <ChevronRight size={19} color={dim} />}
      </Row>
    </Tap>
  )
}

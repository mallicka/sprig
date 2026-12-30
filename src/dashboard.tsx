import { DateRow } from './calendar'
import { View, ScrollView, Image, useWindowDimensions } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import {
  NotebookText,
  ChartNoAxesColumn,
  BookHeart,
  Settings2,
  Flame,
  ChevronRight,
  ScanBarcode,
  Plus,
  Coffee,
  Salad,
  Soup,
  Apple,
  Target,
  Bell,
  ShieldCheck,
  Utensils,
} from 'lucide-react-native'
import { useDiary, type Tab } from './state'
import {
  colors,
  dim,
  ink,
  green,
  mint,
  Round,
  Tap,
  T,
  Row,
  Card,
  Menu,
  Brand,
  Fade,
  Photo,
  line,
} from './ui'
import { meals, fmt, total, rewards, names, nutrients } from './model'
import { Library } from './food'
import { Progress } from './progress'
const tabs = [
  ['Diary', NotebookText],
  ['Library', BookHeart],
  ['Progress', ChartNoAxesColumn],
  ['Settings', Settings2],
] as const
const icons = [Coffee, Salad, Soup, Apple]
const shades = ['#ffebc6', '#def0d7', '#e3e7fd', '#ffe0d3']
export function Dashboard({ tab }: { tab: Tab }) {
  const { home, go, data, today } = useDiary()
  const wide = useWindowDimensions().width >= 820
  const stats = rewards(data, today)
  const nav = (
    <Row style={{ gap: wide ? 8 : 0 }}>
      {tabs.map(([name, Icon]) => (
        <Tap
          run={() => home(name)}
          key={name}
          style={{
            flex: wide ? undefined : 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: wide ? 8 : 3,
            flexDirection: wide ? 'row' : 'column',
            paddingHorizontal: wide ? 16 : 0,
            paddingVertical: 10,
            borderRadius: 44,
            backgroundColor: wide && name === tab ? mint : 'transparent',
          }}
        >
          <Icon
            size={wide ? 19 : 23}
            color={tab === name ? green : dim}
            strokeWidth={tab === name ? 2.6 : 1.8}
          />
          <T
            weight={tab === name ? 'heavy' : 'medium'}
            size={wide ? 15 : 12}
            tone={tab === name ? green : dim}
          >
            {name}
          </T>
        </Tap>
      ))}
    </Row>
  )
  return (
    <View className="flex-1">
      <Row
        style={{
          maxWidth: 1080,
          width: '100%',
          alignSelf: 'center',
          paddingHorizontal: 20,
          paddingTop: wide ? 28 : 14,
          paddingBottom: 14,
        }}
      >
        <Brand />
        {wide && nav}
        <Tap run={() => home('Progress')} label="Streaks and points">
          <Row
            style={{
              backgroundColor: '#ffeed8',
              paddingVertical: 8,
              paddingHorizontal: 13,
              borderRadius: 28,
              gap: 6,
            }}
          >
            <Flame color="#bb4e1d" fill="#ff924a" size={19} />
            <T weight="bold" size={14} tone="#963917">
              {stats.food} day{stats.food === 1 ? '' : 's'}
            </T>
          </Row>
        </Tap>
      </Row>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          width: '100%',
          maxWidth: wide && tab === 'Diary' ? 1080 : 620,
          alignSelf: 'center',
          paddingHorizontal: 20,
          paddingTop: wide ? 28 : 10,
          paddingBottom: 36,
        }}
      >
        <Fade>
          <View className="gap-5">
            {tab === 'Diary' ? (
              <Diary wide={wide} />
            ) : tab === 'Library' ? (
              <Library />
            ) : tab === 'Progress' ? (
              <Progress />
            ) : (
              <>
                <T weight="heavy" size={34}>
                  Settings
                </T>
                <Card style={{ gap: 25 }}>
                  <Menu
                    title="Daily goals"
                    detail={fmt(data.goals.kcal) + ' kcal per day'}
                    icon={Target}
                    run={() => go({ kind: 'goals' })}
                  />
                  <Menu
                    title="Meal reminders"
                    detail={data.times.length ? data.times.join(' · ') : 'Off'}
                    icon={Bell}
                    bg="#ffebc6"
                    run={() => go({ kind: 'reminders' })}
                  />
                </Card>
                <Card>
                  <Menu
                    title="Privacy policy"
                    detail="Storage, permissions and online lookup"
                    icon={ShieldCheck}
                    run={() => go({ kind: 'privacy' })}
                  />
                  <T weight="bold" size={19}>
                    Private by design
                  </T>
                  <T tone={dim}>
                    Your diary and photos live on this device. Optional online lookups send a
                    barcode to Open Food Facts. Clearing app or browser data erases your entries.
                  </T>
                </Card>
                <T size={13} tone={dim}>
                  Sprig 1.0 · Nutrition estimates from USDA FoodData Central, SR Legacy and April
                  2025 branded foods. Check serving sizes and nutrition facts against the package.
                </T>
              </>
            )}
          </View>
        </Fade>
      </ScrollView>
      {!wide && <View className="bg-white border-t border-line px-3 py-1">{nav}</View>}
    </View>
  )
}

function Diary({ wide }: { wide: boolean }) {
  const { data, date, go } = useDiary()
  const logs = data.logs.filter((l) => l.date === date),
    sum = total(logs),
    goals = data.goals
  const left = Math.round(goals.kcal) - Math.round(sum.kcal)
  const size = wide ? 170 : 124,
    radius = size / 2 - 7,
    c = 2 * Math.PI * radius
  return (
    <>
      <DateRow />
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 28 : 22 }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 20 }}>
          <Card
            style={{
              backgroundColor: '#e8f3d9',
              borderColor: '#daeac9',
              padding: wide ? 28 : 18,
              gap: 22,
            }}
          >
            <Row style={{ justifyContent: 'space-around' }}>
              <View
                style={{
                  width: size,
                  height: size,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Svg width={size} height={size} style={{ position: 'absolute' }}>
                  <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#cddfbc"
                    fill="none"
                    strokeWidth={11}
                  />
                  <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={left >= 0 ? green : '#dd7548'}
                    fill="none"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeDasharray={[c, c]}
                    strokeDashoffset={c * (1 - Math.min(1, sum.kcal / goals.kcal))}
                    rotation={-90}
                    origin={size / 2 + ',' + size / 2}
                  />
                </Svg>
                <T size={wide ? 36 : 26} weight="heavy">
                  {fmt(Math.abs(left))}
                </T>
                <T size={13} tone={green} weight="bold">
                  kcal {left >= 0 ? 'left' : 'over'}
                </T>
              </View>
              <View className="gap-4">
                <View>
                  <Row style={{ justifyContent: 'flex-start', gap: 6 }}>
                    <Utensils color={green} size={15} />
                    <T size={13} tone={green}>
                      Eaten
                    </T>
                  </Row>
                  <T weight="heavy" size={22}>
                    {fmt(sum.kcal)} kcal
                  </T>
                </View>
                <Tap run={() => go({ kind: 'goals' })}>
                  <Row style={{ justifyContent: 'flex-start', gap: 6 }}>
                    <Target color={green} size={16} />
                    <T size={13} tone={green}>
                      Daily goal
                    </T>
                  </Row>
                  <T weight="heavy" size={22}>
                    {fmt(goals.kcal)} kcal
                  </T>
                </Tap>
              </View>
            </Row>
            <Row>
              {nutrients.slice(1).map((k, i) => (
                <View key={k} className="flex-1 gap-1">
                  <T size={14} weight="bold">
                    {names[k]}
                  </T>
                  <View className="h-2 rounded-full bg-white overflow-hidden">
                    <View
                      style={{
                        height: 8,
                        width: (Math.min(100, (sum[k] / goals[k]) * 100) + '%') as `${number}%`,
                        borderRadius: 10,
                        backgroundColor: colors[i],
                      }}
                    />
                  </View>
                  <T tone={dim} size={12}>
                    {fmt(sum[k])} / {goals[k]} g
                  </T>
                </View>
              ))}
            </Row>
          </Card>
          {wide && (
            <Card>
              <Row>
                <Image source={require('../assets/hero.png')} style={{ width: 100, height: 88 }} />
                <View className="flex-1 gap-1">
                  <T weight="bold" size={19}>
                    {logs.length ? 'Keep it growing!' : 'Start with one bite'}
                  </T>
                  <T tone={dim}>Earn 10 points for every food you log.</T>
                </View>
              </Row>
            </Card>
          )}
        </View>
        <View style={{ flex: wide ? 1.18 : undefined, gap: 12 }}>
          <Row>
            <T weight="heavy" size={24}>
              Meals
            </T>
            <Tap run={() => go({ kind: 'scan', meal: 'Breakfast' })}>
              <Row style={{ gap: 6, paddingVertical: 4 }}>
                <ScanBarcode size={20} color={green} />
                <T weight="bold" tone={green}>
                  Scan barcode
                </T>
              </Row>
            </Tap>
          </Row>
          {meals.map((meal, i) => {
            const entries = logs.filter((l) => l.meal === meal),
              Icon = icons[i]
            return (
              <Card key={meal} style={{ padding: 15, gap: 8 }}>
                <Row>
                  <Tap style={{ flex: 1 }} run={() => go({ kind: 'search', meal })}>
                    <Row style={{ justifyContent: 'flex-start' }}>
                      <View
                        className="rounded-2xl items-center justify-center"
                        style={{ width: 45, height: 45, backgroundColor: shades[i] }}
                      >
                        <Icon color={ink} size={23} />
                      </View>
                      <View>
                        <T weight="bold" size={17}>
                          {meal}
                        </T>
                        <T size={14} tone={dim}>
                          {fmt(total(entries).kcal)} kcal
                        </T>
                      </View>
                    </Row>
                  </Tap>
                  <Round
                    label={'Add ' + meal}
                    run={() => go({ kind: 'search', meal })}
                    icon={Plus}
                  />
                </Row>
                {entries.map((l) => (
                  <Tap key={l.id} run={() => go({ kind: 'log', entry: l, food: l.food, meal })}>
                    <Row style={{ paddingTop: 10, borderTopWidth: 1, borderTopColor: line }}>
                      {l.photo && <Photo name={l.photo} />}
                      <View className="flex-1">
                        <T lines={2}>{l.food.name}</T>
                        <T tone={dim} size={13}>
                          {l.qty} × {l.food.unit}
                        </T>
                      </View>
                      <T weight="bold">{fmt(l.food.kcal * l.qty)} kcal</T>
                      <ChevronRight size={16} color={dim} />
                    </Row>
                  </Tap>
                ))}
              </Card>
            )
          })}
        </View>
      </View>
    </>
  )
}

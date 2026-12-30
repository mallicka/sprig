import { useEffect, useRef, useState } from 'react'
import { Platform, View } from 'react-native'
import { Camera as CameraIcon, Globe, Plus, Search, ScanBarcode } from 'lucide-react-native'
import { Camera } from './camera'
import { type Meal, normalize } from './model'
import { onlineLookup } from './online'
import { lookup } from './catalog'
import { useDiary } from './state'
import { Frame, Button, Card, Field, T, dim, ErrorLine, green } from './ui'
export function Scanner({ meal }: { meal: Meal }) {
  const { data, go } = useDiary()
  const [live, open] = useState(false),
    [code, set] = useState(''),
    [error, show] = useState(''),
    [busy, wait] = useState(false),
    [missing, miss] = useState(false)
  const lock = useRef(false)
  const active = useRef(true)
  const request = useRef<AbortController | null>(null)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      request.current?.abort()
    }
  }, [])
  async function searchOnline() {
    if (lock.current) return
    lock.current = true
    wait(true)
    show('')
    const controller = new AbortController()
    request.current = controller
    const timer = setTimeout(() => controller.abort(), 9000)
    try {
      const food = await onlineLookup(code, controller.signal, Platform.OS === 'web')
      if (!active.current) return
      if (food) go({ kind: 'log', food, meal })
      else show('No complete nutrition label found online. Add the details from the package.')
    } catch {
      if (active.current) show('Online lookup unavailable. Try again or enter the label below.')
    } finally {
      clearTimeout(timer)
      lock.current = false
      request.current = null
      if (active.current) wait(false)
    }
  }
  async function scan(s: string) {
    if (lock.current) return
    open(false)
    set(s)
    miss(false)
    show('')
    if (!/^\d{8,14}$/.test(s) || !normalize(s))
      return show('Enter 8 to 14 digits from the barcode.')
    lock.current = true
    wait(true)
    try {
      const food = await lookup(s, data.foods)
      if (!active.current) return
      if (food) go({ kind: 'log', food, meal })
      else miss(true)
    } catch {
      show('Could not read the local catalog. Try again or enter the label.')
      miss(true)
    } finally {
      lock.current = false
      wait(false)
    }
  }
  return (
    <Frame title="Scan barcode">
      <Card style={{ alignItems: 'center', backgroundColor: '#eef5de' }}>
        {live ? (
          <View style={{ width: '100%', borderRadius: 18, overflow: 'hidden' }}>
            <Camera
              found={scan}
              failed={() => {
                open(false)
                show('Camera unavailable. Check permissions or enter the code below.')
              }}
            />
          </View>
        ) : (
          <ScanBarcode size={86} color={green} strokeWidth={1.25} />
        )}
        <T size={21} weight="heavy">
          {live ? 'Center the barcode' : 'Find a packaged food'}
        </T>
        <T tone={dim} style={{ textAlign: 'center' }}>
          Search 434,260 USDA barcodes and your saved foods on this device.
        </T>
        <View className="w-full">
          <Button
            icon={CameraIcon}
            title={live ? 'Stop camera' : 'Start camera'}
            disabled={busy}
            onPress={() => {
              open(!live)
              show('')
              miss(false)
            }}
          />
        </View>
      </Card>
      <Field
        label="Barcode number"
        placeholder="Enter digits manually"
        keyboardType="number-pad"
        maxLength={14}
        value={code}
        editable={!busy}
        set={(s) => {
          set(s)
          miss(false)
          show('')
        }}
      />
      <ErrorLine message={error} />
      {missing ? (
        <Card>
          <T weight="bold">No local match for {code}</T>
          <T tone={dim}>
            Online lookup sends this barcode to Open Food Facts. Your diary and photos stay on this
            device.
          </T>
          <Button
            title={busy ? 'Searching online…' : 'Look up online'}
            disabled={busy}
            icon={Globe}
            onPress={searchOnline}
          />
          <T tone={dim}>Or enter the label to save this barcode for future scans.</T>
          <Button
            title="Create food"
            light
            disabled={busy}
            icon={Plus}
            onPress={() => go({ kind: 'create', meal, barcode: code })}
          />
        </Card>
      ) : (
        <Button
          title={busy ? 'Looking up…' : 'Look up barcode'}
          icon={Search}
          light
          disabled={!code || busy}
          onPress={() => scan(code.trim())}
        />
      )}
    </Frame>
  )
}

import '../global.css'
import { Slot } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { SafeAreaProvider } from 'react-native-safe-area-context'
export default function Layout() {
  const [ready, error] = useFonts({
    regular: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    medium: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
    bold: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
    heavy: require('@expo-google-fonts/dm-sans/800ExtraBold/DMSans_800ExtraBold.ttf'),
  })
  if (!ready && !error) return null
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Slot />
    </SafeAreaProvider>
  )
}

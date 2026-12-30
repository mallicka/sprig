import { Linking } from 'react-native'
import { Card, Frame, T, Tap, green, dim } from './ui'
import sections from './privacy.json'
export function Privacy() {
  return (
    <Frame title="Privacy policy">
      {sections.map(({ title, body, url }) => (
        <Card key={title}>
          <T size={20} weight="bold">
            {title}
          </T>
          <T tone={dim}>{body}</T>
          {url && (
            <Tap run={() => void Linking.openURL(url).catch(() => {})}>
              <T tone={green} weight="bold">
                {title === 'Questions' ? 'Contact support' : 'Open Food Facts privacy policy'} ↗
              </T>
            </Tap>
          )}
        </Card>
      ))}
    </Frame>
  )
}

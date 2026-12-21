import '@fontsource-variable/manrope'
import './style.css'
import './report.css'

export const metadata = {
  title: 'TokenTab · LLM cost calculator',
  description: 'Compare monthly LLM costs, model choices, prompt caching, batch pricing and routing.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

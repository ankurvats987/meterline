import '@fontsource-variable/manrope'
import './style.css'

export const metadata = {
  title: 'TokenTab · LLM cost calculator',
  description: 'Check monthly API costs and compare batch and committed pricing for your workloads.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

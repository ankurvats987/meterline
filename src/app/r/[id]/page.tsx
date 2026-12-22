import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { readReport } from '../../../server/store'
import { siteUrl } from '../../../server/reports'
import { strategyNames } from '../../../report'
import Results, { money } from '../../Results'
import { CopyLink } from '../../Share'

type Props = { params: Promise<{ id: string }> }
const getReport = cache(readReport)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const data = await getReport(id)
  if (!data) return { title: 'Report unavailable' }
  const url = `${siteUrl()}/r/${id}`
  const title = `${money(data.report.annual)} in potential annual LLM savings · TokenTab`
  const description = `From ${money(data.report.current)} to ${money(data.report.monthly)} per month. See the models and the math.`
  const images = [{ url: `${url}/card`, width: 1200, height: 630, alt: title }]
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { type: 'website', url, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export default async function SavedReport({ params }: Props) {
  const { id } = await params
  const data = await getReport(id)
  if (!data) notFound()
  const { form, strategy, report, hitRate } = data
  const settings = (
    <section className="panel fixedSettings">
      <h2>Saved scenario</h2>
      <dl>
        <div>
          <dt>Strategy</dt>
          <dd>{strategyNames[strategy]}</dd>
        </div>
        <div>
          <dt>Cache hit rate</dt>
          <dd>{hitRate}%</dd>
        </div>
        <div>
          <dt>Meterline commitment</dt>
          <dd>{form.committed ? '20% off' : 'Off'}</dd>
        </div>
      </dl>
      <p>This snapshot keeps the original estimates even if prices change.</p>
    </section>
  )
  return (
    <>
      <header>
        <div className="wrap row">
          <a className="brand" href="/">
            <span className="mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            TokenTab
          </a>
          <a className="startLink" href="/">
            Try your own <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <main className="wrap report">
        <div className="row publicTools">
          <span>Shared snapshot</span>
          <CopyLink path={`/r/${id}`} />
        </div>
        <Results form={form} strategy={strategy} report={report} settings={settings} />
        <a className="startLink endLink" href="/">
          Compare your own workload <ArrowUpRight size={17} />
        </a>
      </main>
    </>
  )
}

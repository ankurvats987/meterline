import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { tierNames } from '../tiers'
import type { Snapshot } from '../report'

const labels = {
  model: 'Model switch',
  routing: 'Routing',
  batch: 'Batch',
  cache: 'Caching',
  capacity: 'Commitment',
}
const keys = Object.keys(labels) as (keyof typeof labels)[]
const colors = ['#7050ce', '#d36a46', '#24866f', '#4681cb', '#aa7619']
const trades: Record<string, string> = {
  'Mistral 5 Nano': 'Preview model. Test complex instructions.',
  'Mistral 5 Flash': 'Preview model. Check stability before migrating.',
  'Qwen3.8 27B': 'Groq preview. No cache discount assumed.',
  'DeepSeek V4 Pro': 'No batch discount. Rates vary by time.',
  'DeepSeek V4.1 Flash': 'No batch discount. Rates vary by time.',
  'Claude Haiku 5.5': 'Higher rate above 100k input tokens.',
  'Ministral 3B': 'Small model. Test ambiguous inputs.',
}
const fallbackTrade = [
  '',
  'Test complex cases and edge conditions.',
  'Verify domain-specific accuracy.',
  'Higher capability can cost more per token.',
]
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export function money(n: number) {
  if (Math.abs(n) < 1e-9) return '$0.00'
  return Math.abs(n) < 0.01 ? (n < 0 ? '−<$0.01' : '<$0.01') : usd.format(n)
}

type Props = Pick<Snapshot, 'report' | 'form' | 'strategy'> & {
  settings: ReactNode
  actions?: ReactNode
}

export default function Results({ form, report, strategy, settings, actions }: Props) {
  const { current, monthly, savings, annual, levers, rows } = report
  const positive = Object.values(levers).reduce((sum, n) => sum + Math.max(0, n), 0)

  return (
    <>
      <div className="reportTitle row">
        <h1 tabIndex={-1}>Savings report</h1>
        <span>
          {rows.length} workload{rows.length === 1 ? '' : 's'} · USD
        </span>
      </div>
      <div className="totals" aria-live="polite">
        <div>
          Current / month<strong>{money(current)}</strong>
        </div>
        <div>
          Estimated / month<strong>{money(monthly)}</strong>
        </div>
        <div>
          Annual savings<strong>{money(annual)}</strong>
        </div>
      </div>
      <div className="reportGrid">
        {settings}
        <section className="panel breakdown">
          <h2>
            Where you save <span>{money(savings)} / mo</span>
          </h2>
          <div className="savingsBar" aria-hidden="true">
            {keys.map((key, i) => (
              <span
                key={colors[i]}
                style={{
                  width: positive ? `${(100 * Math.max(0, levers[key])) / positive}%` : '0%',
                  background: colors[i],
                }}
              />
            ))}
          </div>
          <dl>
            {keys.map((key, i) => (
              <div key={key}>
                <dt>
                  <i className="dot" style={{ background: colors[i] }} />
                  {labels[key]}
                </dt>
                <dd>{money(levers[key])}</dd>
              </div>
            ))}
          </dl>
          {(levers.model < 0 || levers.routing < 0) && (
            <p>Higher list prices offset some of the other savings. The bar shows gross reductions.</p>
          )}
        </section>
      </div>
      {actions}
      <h2 className="linesTitle">Workload breakdown</h2>
      {rows.map((row, i) => {
        const line = form.lines[i]
        const { selected, current, options, routed, target } = row
        const switched = current.name !== selected.name
        return (
          <article className="panel result" key={line.id}>
            <div className="row">
              <span className="eyebrow">
                {i + 1} · {line.task} · {Number(line.requestsPerMonth).toLocaleString('en-US')} requests
              </span>
              <strong>Save {money(row.saved)} / mo</strong>
            </div>
            <p className="volumes">
              {Number(line.inputTokensPerRequest).toLocaleString('en-US')} input ·{' '}
              {Number(line.outputTokensPerRequest).toLocaleString('en-US')} output tokens per request
            </p>
            <h3>
              {current.name} ({money(current.list)}) <ArrowRight size={18} />{' '}
              {routed ? `Split with ${target}` : switched ? selected.name : 'Keep model'} (
              {money(row.monthly)})
            </h3>
            {row.warning ? (
              <p className="warning">
                The current setup falls outside your quality or size limits. The numbers show billing
                changes only.
              </p>
            ) : (
              <p>
                {routed
                  ? `Send ${routed.toLocaleString('en-US')} easy requests to ${target} and keep the rest on ${current.name}.`
                  : switched
                    ? `${selected.name} is the lowest-cost candidate at or above the ${tierNames[row.minimum].toLowerCase()} tier for this task.`
                    : strategy === 'split'
                      ? 'No qualifying small model reduces the cost of this split.'
                      : strategy === 'keep'
                        ? 'This scenario preserves the current model.'
                        : 'No eligible switch reduces this bill.'}
              </p>
            )}
            <p className="note">
              {routed ? 'Cache starts are counted separately on both models' : selected.note} · Batch{' '}
              {money(selected.batch)} · Cache {money(selected.cache)}
            </p>
            {options.length > 0 && (
              <>
                <h4>Top full-workload options · before commitment</h4>
                <div className="choices">
                  {options.map((option) => (
                    <div className="choice" key={option.name}>
                      <span>
                        {option.provider} · {tierNames[option.tier]}
                      </span>
                      <strong>{option.name}</strong>
                      <b>{money(option.monthly)} / mo</b>
                      <p>{trades[option.name] ?? fallbackTrade[option.tier]}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </article>
        )
      })}
      <details>
        <summary>Assumptions and calculation order</summary>
        <p>
          Each line starts at uncached list price. A switch replaces all its traffic. Routing is an
          alternative pilot using up to 20% of the same volume. The split is a pilot estimate. Check the
          share of easy requests in your own traffic.
        </p>
        <p>
          We apply batch pricing on eligible traffic and cache only the remaining input prefix. The
          initial 75% hit rate is illustrative. Adjust it using your logs. We deduct extra cache write
          costs and skip unprofitable caching.
        </p>
        <p>
          Meterline applies last. DeepSeek alternatives assume peak rates unless your original line
          specifies otherwise. Month-to-year estimates use 12 identical months. Tiers are judgments. Test
          real prompts before changing providers.
        </p>
      </details>
    </>
  )
}

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { optimize, type Strategy } from '../optimizer'
import { tierNames } from '../tiers'
import type { Draft } from '../workload'

const strategies = [
  ['best', 'Best eligible model'],
  ['split', 'Route 20%'],
  ['keep', 'Keep current'],
] as const

const labels = {
  model: 'Model switch',
  routing: 'Routing',
  batch: 'Batch',
  cache: 'Caching',
  capacity: 'Commitment',
}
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
function money(n: number) {
  if (Math.abs(n) < 1e-9) return '$0.00'
  return Math.abs(n) < 0.01 ? (n < 0 ? '−<$0.01' : '<$0.01') : usd.format(n)
}

type Props = {
  form: Draft
  onEdit: () => void
  onCommitment: (value: boolean) => void
}

export default function Report({ form, onEdit, onCommitment }: Props) {
  const [strategy, setStrategy] = useState<Strategy>('best')
  const [hitRate, setHitRate] = useState(75)
  const report = optimize(form, strategy, hitRate)
  if (!report)
    return (
      <button type="button" onClick={onEdit}>
        Finish your workloads
      </button>
    )
  const { current, monthly, savings, annual, levers, rows } = report
  const positive = Object.values(levers).reduce((sum, n) => sum + Math.max(0, n), 0)

  return (
    <div className="report">
      <button className="back" type="button" onClick={onEdit}>
        <ArrowLeft size={16} />
        Edit workloads
      </button>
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
        <section className="panel settings">
          <h2>Compare strategies</h2>
          <div className="segmented">
            {strategies.map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-pressed={strategy === id}
                onClick={() => setStrategy(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <p>
            {strategy === 'split'
              ? 'Assume one in five requests is easy enough to try on a smaller model. Both models must meet your quality setting.'
              : strategy === 'best'
                ? 'Compare the full monthly cost of models that meet your task and quality requirements.'
                : 'Keep each model and change only how requests are billed.'}
          </p>
          <label className="hitRate">
            <span className="row">
              Cache hit rate after warm-up <b>{hitRate}%</b>
            </span>
            <input
              type="range"
              aria-label="Cache hit rate"
              value={hitRate}
              onChange={(e) => setHitRate(Number(e.target.value))}
            />
          </label>
          <label className="capacity">
            <input
              type="checkbox"
              checked={form.committed}
              onChange={(e) => onCommitment(e.target.checked)}
            />
            Apply Meterline’s assumed 20% discount
          </label>
        </section>
        <section className="panel breakdown">
          <h2>
            Where you save <span>{money(savings)} / mo</span>
          </h2>
          <div className="savingsBar" aria-hidden="true">
            {Object.values(levers).map((value, i) => (
              <span
                key={colors[i]}
                style={{
                  width: positive ? `${(100 * Math.max(0, value)) / positive}%` : '0%',
                  background: colors[i],
                }}
              />
            ))}
          </div>
          <dl>
            {(Object.keys(labels) as (keyof typeof labels)[]).map((key, i) => (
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
      {savings < 50 && (
        <p className="callout">
          Savings are under $50 a month. Check whether switching would be worth the engineering time.
        </p>
      )}
      {savings > 1000 && (
        <p className="callout">
          Over $1,000 in potential monthly savings.{' '}
          {form.committed
            ? 'The estimate includes Meterline’s 20% commitment.'
            : 'Try the Meterline commitment to see the extra discount.'}
        </p>
      )}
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
            <h3>
              {current.name} ({money(current.list)}) <ArrowRight size={18} />{' '}
              {routed ? `Split with ${target}` : switched ? selected.name : 'Keep model'} (
              {money(row.monthly)})
            </h3>
            {row.warning ? (
              <p className="warning">
                The current setup falls outside your
                quality or size limits. The numbers show billing changes only.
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
    </div>
  )
}

import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { optimize, type Strategy } from '../optimizer'
import { strategyNames } from '../report'
import type { Draft } from '../workload'
import Results from './Results'
import Share from './Share'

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

  const settings = (
    <section className="panel settings">
      <h2>Compare strategies</h2>
      <div className="segmented">
        {Object.entries(strategyNames).map(([id, label]) => (
          <button
            type="button"
            key={id}
            aria-pressed={strategy === id}
            onClick={() => setStrategy(id as Strategy)}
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
  )
  return (
    <div className="report">
      <button className="back" type="button" onClick={onEdit}>
        <ArrowLeft size={16} />
        Edit workloads
      </button>
      <Results
        form={form}
        strategy={strategy}
        report={report}
        settings={settings}
        actions={
          <Share
            key={JSON.stringify([form, strategy, hitRate])}
            form={form}
            strategy={strategy}
            hitRate={hitRate}
            report={report}
          />
        }
      />
    </div>
  )
}

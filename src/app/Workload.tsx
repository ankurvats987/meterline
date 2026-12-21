import { ArrowUpRight, Layers, Trash2 } from 'lucide-react'
import { models, ratesFor, sources } from '../models'
import { type Line, qualities, tasks } from '../workload'

type Props = {
  line: Line
  number: number
  change: (fields: Partial<Line>) => void
  remove?: () => void
  cost?: string
  inferred?: string[]
}

const counts = [
  ['requestsPerMonth', 'Requests / month'],
  ['inputTokensPerRequest', 'Avg. input tokens'],
  ['outputTokensPerRequest', 'Avg. output tokens'],
] as const

export default function Workload({ line, number, change, remove, cost, inferred }: Props) {
  const model = models.find((m) => m.name === line.model)
  if (!model) return null
  const { provider } = model
  const rates = ratesFor(model, Number(line.inputTokensPerRequest), line.peak)
  const prefix = Math.floor((Number(line.inputTokensPerRequest) * line.prefix) / 100)
  const deepSeek = provider === 'DeepSeek'

  const mark = (field: string) =>
    inferred?.includes(field) ? <span className="inferred">Inferred</span> : null

  return (
    <section className="workload" aria-label={`Workload ${number}`}>
      <div className="row">
        <h2>
          <Layers size={19} />
          Workload {number}
        </h2>
        <div className="actions">
          <span className="lineCost">{cost}</span>
          {remove && (
            <button type="button" aria-label={`Remove workload ${number}`} onClick={remove}>
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>
      <div className="fields">
        <label>
          Provider {mark('provider')}
          <select
            value={provider}
            onChange={(event) => {
              const first = models.find((m) => m.provider === event.target.value)
              if (first) change({ model: first.name, peak: false })
            }}
          >
            {Object.keys(sources).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Model {mark('model')}
          <select value={line.model} onChange={(e) => change({ model: e.target.value })}>
            {models
              .filter((m) => m.provider === provider)
              .map((m) => (
                <option key={m.name}>{m.name}</option>
              ))}
          </select>
        </label>
      </div>
      {!inferred && (
        <a className="rate" href={sources[provider]} target="_blank" rel="noreferrer">
          {'$'}
          {rates.inputPerMillion} input · {'$'}
          {rates.outputPerMillion} output per 1M tokens
          {rates === model.long && ' · Long prompt'} <ArrowUpRight size={14} />
        </a>
      )}
      {deepSeek && (
        <label className="peak">
          <input
            type="checkbox"
            checked={line.peak}
            onChange={(e) => change({ peak: e.target.checked })}
          />
          Use peak rates (2× off-peak) {mark('peak')}
        </label>
      )}
      <div className="fields counts">
        {counts.map(([field, label]) => (
          <label key={field}>
            {label} {mark(field)}
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              required
              value={line[field]}
              placeholder="Enter a count"
              onChange={(e) => {
                const n = e.target.valueAsNumber
                change({ [field]: Number.isSafeInteger(n) && n >= 0 ? n : '' })
              }}
            />
            {line[field] === '' && <small>Enter a whole number, 0 or more.</small>}
          </label>
        ))}
      </div>
      <div className="fields">
        <label>
          Task type {mark('task')}
          <select value={line.task} onChange={(e) => change({ task: e.target.value as Line['task'] })}>
            {tasks.map((task) => (
              <option key={task}>{task}</option>
            ))}
          </select>
        </label>
        <label>
          Quality requirement {mark('quality')}
          <select
            value={line.quality}
            onChange={(e) => change({ quality: e.target.value as Line['quality'] })}
          >
            {qualities.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="fields sliders">
        <label>
          <span className="row">
            Repeated prefix {mark('prefix')} <b>{line.prefix}%</b>
          </span>
          <input
            type="range"
            aria-label="Repeated prefix"
            value={line.prefix}
            style={{ backgroundSize: `${line.prefix}% 100%` }}
            onChange={(e) => change({ prefix: Number(e.target.value) })}
          />
          <span className="hint">~{prefix.toLocaleString('en-US')} shared tokens per request</span>
        </label>
        <label>
          <span className="row">
            Can wait 24 hours {mark('batch')} <b>{line.batch}%</b>
          </span>
          <input
            type="range"
            aria-label="Can wait 24 hours"
            value={line.batch}
            style={{ backgroundSize: `${line.batch}% 100%` }}
            onChange={(e) => change({ batch: Number(e.target.value) })}
          />
          <span className="hint">
            {deepSeek ? 'No published batch rate applied' : 'Requests eligible for batch pricing'}
          </span>
        </label>
      </div>
    </section>
  )
}

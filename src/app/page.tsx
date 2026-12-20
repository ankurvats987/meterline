'use client'

import { ArrowDown, ArrowUpRight, BookOpen, Check, Plus, ReceiptText, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { models, sources } from '../models'
import { type Draft, draft, estimate, example, quote } from '../workload'
import Workload from './Workload'

const initial: Draft = { lines: [example], committed: false }
const storageKey = 'tokentab-v1'

function money(n: number) {
  if (n > 0 && n < 0.01) return '<$0.01'
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

export default function Calculator() {
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState('Example data')
  const prices = useRef<HTMLDialogElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const bill = estimate(form)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (!saved) return
      const result = draft.safeParse(JSON.parse(saved))
      if (!result.success) return setStatus('Old draft unavailable · showing example')
      setForm(result.data)
      setStatus('Saved on this device')
    } catch {
      setStatus('Could not load draft · showing example')
    }
  }, [])

  function save(next: Draft) {
    setForm(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setStatus('Saved on this device')
    } catch {
      setStatus('Storage unavailable · changes are temporary')
    }
  }

  function addLine() {
    const blank = {
      ...example,
      id: Math.max(...form.lines.map((line) => line.id)) + 1,
      requestsPerMonth: 0,
      prefix: 0,
      batch: 0,
    }
    save({ ...form, lines: [...form.lines, blank] })
    requestAnimationFrame(() => {
      const added = addButton.current?.previousElementSibling
      added?.scrollIntoView({ block: 'nearest' })
      added?.querySelector('select')?.focus({ preventScroll: true })
    })
  }

  return (
    <>
      <header>
        <div className="wrap row">
          <div className="brand">
            <span className="mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            TokenTab <span className="by">by Meterline</span>
          </div>
          <button type="button" onClick={() => prices.current?.showModal()}>
            <BookOpen size={17} />
            Model prices
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="intro row">
          <div>
            <h1>LLM cost calculator</h1>
            <p>See what your API calls cost and how much you could save with batch pricing.</p>
          </div>
          <div className="row">
            <a className="jump" href="#estimate">
              View estimate
              <ArrowDown size={15} />
            </a>
            <button
              type="button"
              className="reset"
              onClick={() => {
                if (!window.confirm('Replace all workloads with the example?')) return
                save(initial)
                try {
                  localStorage.removeItem(storageKey)
                  setStatus('Example data')
                } catch {
                  setStatus('Example data · changes are temporary')
                }
              }}
            >
              <RotateCcw size={15} />
              Reset example
            </button>
          </div>
        </div>
        <div className="calculator">
          <div className="editor">
            {form.lines.map((line, i) => {
              const cost = quote(line)
              return (
                <Workload
                  key={line.id}
                  line={line}
                  number={i + 1}
                  cost={cost ? `${money(cost.total)} / mo` : 'Incomplete'}
                  change={(fields) =>
                    save({
                      ...form,
                      lines: form.lines.map((item, j) => (j === i ? { ...item, ...fields } : item)),
                    })
                  }
                  remove={
                    form.lines.length > 1
                      ? () => save({ ...form, lines: form.lines.filter((_, j) => j !== i) })
                      : undefined
                  }
                />
              )
            })}
            <button className="add" type="button" ref={addButton} onClick={addLine}>
              <Plus size={18} />
              Add workload
            </button>
            <div className="status" role="status">
              {status === 'Saved on this device' && <Check size={15} />}
              {status}
            </div>
          </div>
          <aside id="estimate">
            {!bill ? (
              <div className="receipt">Fill in the missing counts to see your total.</div>
            ) : (
              <>
                <div className="receipt">
                  <div className="row">
                    <h2>
                      <ReceiptText size={19} />
                      Monthly spend
                    </h2>
                    <span className="unit">USD</span>
                  </div>
                  <div className="amount" aria-live="polite">
                    {money(bill.current)}
                  </div>
                  <div className="bar" aria-hidden="true" style={{ opacity: bill.current ? 1 : 0 }}>
                    <span
                      style={{ width: bill.current ? `${(bill.input / bill.current) * 100}%` : 0 }}
                    />
                  </div>
                  <dl>
                    <div>
                      <dt>
                        <i className="dot" />
                        Input tokens
                      </dt>
                      <dd>{money(bill.input)}</dd>
                    </div>
                    <div>
                      <dt>
                        <i className="dot output" />
                        Output tokens
                      </dt>
                      <dd>{money(bill.output)}</dd>
                    </div>
                  </dl>
                  <div className="rule" />
                  <div className="row">
                    <span>Batch savings</span>
                    <strong>{money(bill.batch)}</strong>
                  </div>
                  <label className="switch row">
                    <span>
                      Meterline commitment <em>20% off</em>
                    </span>
                    <input
                      type="checkbox"
                      checked={form.committed}
                      onChange={(e) => save({ ...form, committed: e.target.checked })}
                    />
                  </label>
                  {form.committed && (
                    <div className="row saving">
                      <span>Commitment savings</span>
                      {money(bill.capacity)}
                    </div>
                  )}
                  <div className="rule" />
                  <div className="row after">
                    <span>After discounts</span>
                    <strong>
                      {money(bill.monthly)}
                      <small> / mo</small>
                    </strong>
                  </div>
                </div>
                <div className="coupon" aria-live="polite">
                  <span>Potential annual savings</span>
                  <strong>{money(bill.annualSavings)}</strong>
                  <span>{money(bill.batch + bill.capacity)} saved per month</span>
                </div>
              </>
            )}
            <details>
              <summary>How is this calculated?</summary>
              <p>
                We price input and output separately at standard text rates. Split short and long
                requests into different workloads if they cross a pricing threshold.
              </p>
              <p>
                Batch pricing halves the cost of eligible requests, assuming the same average token
                counts. DeepSeek uses the selected time band instead. The optional Meterline scenario
                takes another 20% off the remaining bill.
              </p>
              <p>
                Annual savings assume 12 identical months. Task, quality and repeated prefix are saved
                for later comparisons. This estimate excludes cache hits, model changes, taxes and tools.
              </p>
            </details>
          </aside>
        </div>
      </main>
      <dialog ref={prices} aria-label="Model prices">
        <div className="row">
          <h2>Model prices</h2>
          <button type="button" aria-label="Close" onClick={() => prices.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <p>USD per million tokens · Checked 20 Dec 2026</p>
        <p>
          Base rates for short requests. DeepSeek shows off-peak rates. Select a provider to check its
          pricing.
        </p>
        <table>
          <thead>
            <tr>
              <th>Model</th>
              <th>Input</th>
              <th>Output</th>
            </tr>
          </thead>
          {Object.entries(sources).map(([name, url]) => (
            <tbody key={name}>
              <tr>
                <th colSpan={3}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {name} <ArrowUpRight size={14} />
                  </a>
                </th>
              </tr>
              {models
                .filter((m) => m.provider === name)
                .map((m) => (
                  <tr key={m.name}>
                    <td>{m.name}</td>
                    <td>
                      {'$'}
                      {m.inputPerMillion}
                    </td>
                    <td>
                      {'$'}
                      {m.outputPerMillion}
                    </td>
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </dialog>
    </>
  )
}

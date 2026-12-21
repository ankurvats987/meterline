import { useState } from 'react'
import { ArrowRight, PencilLine } from 'lucide-react'
import { maxLength, type Review, toReview } from '../intake'
import type { Line } from '../workload'
import Workload from './Workload'

type Props = {
  onReview: (active: boolean) => void
  onApply: (lines: Line[]) => void
}

export default function Intake({ onReview, onApply }: Props) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<Review[]>([])

  async function extract() {
    setBusy(true)
    setError('')
    try {
      if (location.protocol === 'file:') {
        setError('The offline preview supports manual entry only.')
        return
      }
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: text }),
        signal: AbortSignal.timeout(19000),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Could not extract the workload.')
        return
      }
      setPending(toReview(data))
      onReview(true)
      window.scrollTo(0, 0)
    } catch (err) {
      setError(
        err instanceof Error && err.name === 'TimeoutError'
          ? 'Request timed out.'
          : 'Could not read a valid response.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (pending.length) {
    const ready = pending.every(
      ({ line }) =>
        line.requestsPerMonth !== '' &&
        line.inputTokensPerRequest !== '' &&
        line.outputTokensPerRequest !== '',
    )
    return (
      <section className="review">
        <p>
          <span className="inferred">Inferred</span> marks details missing from your description. Check
          model names and token estimates in particular.
        </p>
        {pending.map(({ line, inferred }, i) => (
          <Workload
            key={line.id}
            number={i + 1}
            line={line}
            inferred={inferred}
            change={(fields) =>
              setPending(
                pending.map((item) =>
                  item.line.id !== line.id
                    ? item
                    : {
                        line: { ...line, ...fields },
                        inferred: inferred.filter(
                          (key) => !(key in fields) && !(key === 'provider' && fields.model),
                        ),
                      },
                ),
              )
            }
            remove={
              pending.length > 1
                ? () => setPending(pending.filter((item) => item.line.id !== line.id))
                : undefined
            }
          />
        ))}
        <div className="row">
          <button
            type="button"
            onClick={() => {
              setPending([])
              onReview(false)
            }}
          >
            Discard draft
          </button>
          <button
            type="button"
            className="primary"
            disabled={!ready}
            onClick={() => {
              onApply(pending.map((item) => item.line))
              onReview(false)
              setPending([])
              setOpen(false)
              setText('')
              window.scrollTo(0, 0)
            }}
          >
            Replace &amp; calculate <ArrowRight size={16} />
          </button>
        </div>
      </section>
    )
  }

  return (
    <div className="intake">
      <button
        type="button"
        className="openIntake"
        disabled={busy}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <PencilLine size={17} />
        Describe your workload <span>AI</span>
      </button>
      {open && (
        <div className="prompt">
          <label htmlFor="description">
            Describe up to five workloads. Leave out private data and keys.
          </label>
          <textarea
            id="description"
            rows={3}
            maxLength={maxLength}
            disabled={busy}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="We run 40k support chats per month on GPT-6.2 Sol and classify 200k tickets overnight."
          />
          <div className="row">
            <span>
              {text.length} / {maxLength} · Sent to OpenAI for reviewable suggestions
            </span>
            <button type="button" className="primary" disabled={busy || !text.trim()} onClick={extract}>
              {busy ? 'Reading…' : 'Review fields'}
              <ArrowRight size={16} />
            </button>
          </div>
          {error && <p role="alert">{error} Use the manual form below. Your entries are unchanged.</p>}
        </div>
      )}
    </div>
  )
}

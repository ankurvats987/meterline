'use client'

import { Check, Copy, Link2, Mail, ArrowUpRight } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { bands, offer, type Snapshot } from '../report'

export function CopyLink({ path }: { path: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const url = () => new URL(path, window.location.origin).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(url())
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <div className="copyLink">
      <button className="primary" type="button" onClick={copy}>
        {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {status === 'copied' ? 'Copied' : 'Copy link'}
      </button>
      {status === 'manual' && (
        <input aria-label="Copy report URL" readOnly value={url()} onFocus={(e) => e.target.select()} />
      )}
    </div>
  )
}

export default function Share({ form, strategy, hitRate, report }: Snapshot) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState<{ path: string; message: string } | null>(null)
  const kind = offer(report.savings)
  const call = kind === 'call'
  const alert = kind === 'alert'
  const option = call ? 'Request a call with Meterline' : 'Tell me when prices drop for my stack'

  async function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (busy) return
    const fields = event ? new FormData(event.currentTarget) : null
    const lead = fields
      ? {
          email: fields.get('email'),
          company: fields.get('company'),
          role: fields.get('role'),
          spend: fields.get('spend') || undefined,
          interest: fields.has('interest') ? kind : 'report',
        }
      : undefined
    setBusy(true)
    setError('')
    try {
      if (location.protocol === 'file:') {
        setError('Saving and email need the running app. This preview is offline.')
        return
      }
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form, strategy, hitRate, lead }),
        signal: AbortSignal.timeout(18000),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Unable to save this report.')
        return
      }
      let message = 'Anyone with this link can view this version.'
      if (lead) {
        message = data.emailed
          ? 'Check your inbox for the link.'
          : 'Email unavailable. Copy the link below to keep it.'
        if (lead.interest === 'call') message += ' Call request saved.'
        if (lead.interest === 'alert') message += ' Price alert signup saved.'
      }
      setSaved({ path: data.path, message })
    } catch {
      setError('Could not confirm the save. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (saved)
    return (
      <section className="saveBox saved row">
        <div role="status">
          <h2>Report saved</h2>
          <p>{saved.message}</p>
        </div>
        <div className="shareActions">
          <a href={saved.path} target="_blank" rel="noreferrer">
            Open report <ArrowUpRight size={16} />
          </a>
          <CopyLink path={saved.path} />
        </div>
      </section>
    )

  return (
    <section className={call ? 'saveBox talk' : 'saveBox'}>
      <div className="row">
        <div>
          <h2>
            {call
              ? 'Review your savings with Meterline'
              : alert
                ? 'Switching may not be worth it'
                : 'Keep this comparison'}
          </h2>
          <p>
            {call
              ? 'Potential savings exceed $1,000 a month. Request a call to discuss routing and committed rates.'
              : alert
                ? 'Under $50 a month in savings. Sign up for price drops on your models.'
                : 'Save a snapshot to revisit later or share with your team.'}
          </p>
        </div>
        <div className="shareActions">
          <button className="shareButton" type="button" disabled={busy} onClick={() => save()}>
            <Link2 size={17} /> {busy && !open ? 'Saving…' : 'Create link'}
          </button>
          <button
            type="button"
            className="primary"
            aria-expanded={open}
            disabled={busy}
            onClick={() => {
              setOpen(!open)
              setError('')
            }}
          >
            <Mail size={16} />{' '}
            {open
              ? 'Close form'
              : call
                ? 'Email & call options'
                : alert
                  ? 'Email & price alerts'
                  : 'Email report'}
          </button>
        </div>
      </div>
      <p className="privacy">
        Anyone with the link can see models, volumes and costs. Contact details stay private.
      </p>
      {open && (
        <form onSubmit={save}>
          <div className="contactFields">
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                required
                placeholder="you@company.com"
              />
            </label>
            <label>
              Company (optional)
              <input name="company" autoComplete="organization" maxLength={100} />
            </label>
            <label>
              Role (optional)
              <input name="role" autoComplete="organization-title" maxLength={100} />
            </label>
            <label>
              Monthly spend (optional)
              <select name="spend" defaultValue="">
                <option value="">Select range</option>
                {bands.map((band) => (
                  <option key={band}>{band}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="row">
            {kind !== 'report' && (
              <label className="capacity">
                <input name="interest" type="checkbox" />
                {option}
              </label>
            )}
            <button className="primary submitReport" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save & email link'}
            </button>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

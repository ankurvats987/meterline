import { ImageResponse } from 'next/og'
import { readReport } from '../../../../server/store'
import { money } from '../../../Results'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const data = await readReport((await params).id)
  if (!data) return new Response('Report unavailable', { status: 404 })
  const { current, monthly, annual, rows } = data.report
  const amount = money(annual)
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#202035',
        color: '#fff',
        padding: '60px 72px',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              transform: 'skewX(-16deg)',
              marginRight: 20,
            }}
          >
            {[25, 41, 32].map((height) => (
              <div
                key={height}
                style={{ width: 10, height, background: '#b9a6ff', marginRight: 5, borderRadius: 3 }}
              />
            ))}
          </div>
          TokenTab
        </div>
        <div style={{ fontSize: 26, color: '#d3c8ff' }}>
          {`LLM cost report · ${rows.length} ${rows.length === 1 ? 'workload' : 'workloads'}`}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 34, color: '#c1f2dc' }}>Potential annual savings</div>
        <div
          style={{
            fontSize: Math.min(124, Math.floor(1500 / amount.length)),
            fontWeight: 700,
            letterSpacing: -3,
            color: '#c1f2dc',
          }}
        >
          {amount}
        </div>
      </div>
      <div style={{ display: 'flex', borderTop: '2px solid #494963', paddingTop: 30 }}>
        {['Current / month', 'Estimated / month'].map((label, i) => {
          const value = money(i ? monthly : current)
          return (
            <div key={label} style={{ width: '50%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ color: '#d3c8ff', fontSize: 25 }}>{label}</div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: Math.min(44, Math.floor(710 / value.length)),
                  marginTop: 8,
                }}
              >
                {value}
              </div>
            </div>
          )
        })}
      </div>
    </div>,
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } },
  )
}

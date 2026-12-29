// Data and safety. A DRAFT: shown only on a developer's machine until every row is confirmed,
// because it makes promises about customer data. To publish: settle each "To confirm", remove
// the beforeLoad and the banner, then add it to the footer and public/sitemap.xml.

import { createFileRoute, notFound } from '@tanstack/react-router'

import { pageHead } from '#/components/site/head'
import { Page, PlainTop } from '#/components/site/Page'
import Section from '#/components/site/Section'

export const Route = createFileRoute('/data')({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => {
    const h = pageHead({ path: '/data', title: 'Data and Safety | VoxioAgents', description: 'What VoxioAgents agents record, where it goes and who can see it.' })
    return { ...h, meta: [...h.meta, { name: 'robots', content: 'noindex' }] }
  },
  component: Data,
})

const ROWS = [
  ['Website demo audio', 'Sent to our voice server and a speech service to be turned into text', 'Not stored', 'No one'],
  ['Website demo transcript', 'Our database', 'To confirm. The privacy page says 90 days, but nothing deletes it yet.', 'To confirm'],
  ['Customer call recording', 'Cloud storage, linked from your dashboard', 'To confirm', 'Your dashboard users. Our staff: to confirm'],
  ['Customer call transcript', 'Our database, and your systems if you connect them', 'To confirm', 'Your dashboard users. Our staff: to confirm'],
  ['What the AI reads', 'The AI model provider chosen for your agent', 'To confirm for each provider', 'To confirm'],
]

function Data() {
  return (
    <Page top={<PlainTop title="What we record and where it goes" lead="DRAFT. Visible only in development until each “To confirm” is settled." />}>
      <Section title="Data, place, time and access">
        <div className="vx-legal-scroll">
          <table className="vx-table" style={{ minWidth: 720, marginTop: 40 }}>
            <thead><tr><th scope="col">Data</th><th scope="col">Where it goes</th><th scope="col">How long</th><th scope="col">Who can see it</th></tr></thead>
            <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Countries" lead="To confirm: which countries each service processes data in, and whether customers in India and Singapore can keep it at home." />
      <div className="vx-end" />
    </Page>
  )
}

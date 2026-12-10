// the hero — the numbers each product page led with — and it is gone from all
// three product pages together so they stay one device, not two. The hero is now
// copy and its two buttons, and the section under it starts

import { createFileRoute, Link } from '@tanstack/react-router'

import Rotator, { AVATAR_LINES } from '#/components/Rotator'

import LocalPrice from '#/components/LocalPrice'
import SpeaksLocal from '#/components/SpeaksLocal'
import { Glyph } from '#/components/Glyphs'
import ProductCross from '#/components/ProductCross'
import SiteFooter from '#/components/SiteFooter'
import { useReveal } from '#/components/useReveal'

import '#/styles/forms.css'
import '#/styles/avatar.css'
import '#/styles/demo.css'

export const Route = createFileRoute('/avatar')({
  head: () => ({
    meta: [
      { title: 'AI Role-Play Avatars for Training: Voxio' },
      { name: 'description', content: '3D AI avatars play patients, customers and citizens for training, then score and coach. Rolled out to every SIT student. ₹9.50 a minute, all-in.' },
      { property: 'og:title', content: 'Practice the conversation that goes wrong' },
      { property: 'og:description', content: 'A 3D character plays the difficult person — the frightened patient, the resident who has stopped cooperating — and refuses to make it easy. It watches how your people answer, then drops the character and tells them what they missed.' },
    ],
    links: [{ rel: 'canonical', href: 'https://voxio.in/avatar' }],
  }),
  component: Avatar,
})

function Avatar() {
  useReveal()

  return (
    <>
      <div className="page hero-shell">

        <main className="hero" id="top">
          <div className="hero-copy">

            <span className="badge appear appear--pop" style={{ "--d": "0.22s" }}>
              <svg className="badge-star" width="18" height="20" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
              </svg>
              <Rotator lines={AVATAR_LINES} />
            </span>

            <h1>
              <span className="headline-line">
                <span className="headline-text appear appear--mask" style={{ "--d": "0.42s" }}>Practise the conversation</span>
              </span>
              <span className="headline-line">
                <span className="headline-text appear appear--mask" style={{ "--d": "0.62s" }}>with an AI avatar, <em>before it counts</em>.</span>
              </span>
            </h1>

            <p className="lede appear appear--soft" style={{ "--d": "0.82s" }}>
              A 3D AI avatar plays the patient, customer or citizen your people find hardest
              &mdash; and does not make it easy. When the conversation ends it scores the
              session and walks them through what they should have asked.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-solid appear appear--btn"  to="/contact" style={{ "--d": "0.96s" }}>Book a demo</Link>
              <a className="btn btn-ghost appear appear--side" href="#pricing" style={{ "--d": "1.10s" }}>See the price</a>
            </div>

          </div>
        </main>

        {/* The stats row was removed. It was three claims strung along the floor of
            higher up the page. */}
      </div>

      <div className="scroll">

        {/* ---------- where it runs ---------- */}
        <section className="section section--peek" id="where">
          <div className="section-head rise">
            <span className="eyebrow">In production</span>
            <h2 className="section-title">Rolled out to <em>every SIT student</em>.</h2>
            <p className="section-lede">
              The Singapore Institute of Technology tried it with 100 to 150 students, then
              rolled it out to all of them, on its own servers. Singapore&rsquo;s ministries and
              reintegration agencies use it to train their people.
            </p>
          </div>

          <div className="logo-wall rise" style={{ "--rd": "0.06s" }}>
            <span className="logo-tip" data-label="Singapore Institute of Technology"><img src="/assets/SIT.png" width={1200} height={549} alt="Singapore Institute of Technology" /></span>
            <span className="logo-tip" data-label="Ministry of Social &amp; Family Development"><img src="/assets/MSF.png" width={250} height={123} alt="Ministry of Social and Family Development, Singapore" /></span>
            <span className="logo-tip" data-label="SilverWings XR"><img src="/assets/silver-wings-xr-logo.png" width={267} height={68} alt="SilverWings XR" /></span>
            <span className="logo-tip" data-label="Yellow Ribbon Singapore"><img className="logo-crest logo-fine" src="/assets/yellow-ribbon.png" width={661} height={320} alt="Yellow Ribbon Singapore" /></span>
          </div>

          {/* Kept out of the wall above rather than mixed into it. A logo wall
              is read as a customer list, and these two are being built. */}
          <div className="logo-soon rise" style={{ "--rd": "0.09s" }}>
            <span className="logo-soon-k">In development</span>
            <span className="logo-tip" data-label="Agency for Integrated Care"><img className="logo-crest" src="/assets/agency-for-integrated-care.png" width={324} height={228} alt="Agency for Integrated Care" /></span>
            <span className="logo-tip" data-label="Acetek College"><img className="logo-fine" src="/assets/acetek-college.png" width={385} height={159} alt="Acetek College" /></span>
          </div>

          {/* Three, filling the grid exactly. .split is auto-fit minmax(300px, 1fr),
              with a different person in it. Keep this at three or six, never four. */}
          <div className="split rise section-block" style={{ "--rd": "0.12s" }}>
            <article className="who">
              <Glyph name="withhold" />
              <span className="who-k">Singapore Institute of Technology</span>
              <h3 className="who-t">The patient who will not just tell you</h3>
              <p className="who-b">
                Medical students can name the disease and prescribe the drug, then freeze in
                front of a real person. The avatar hedges, drifts off the point and gets uneasy
                when pushed &mdash; so they have to learn how to <em>ask</em>. It holds a fear it
                will not volunteer until someone gives it room. Afterwards it becomes the teacher
                and reviews the consultation.
              </p>
            </article>

            <article className="who">
              <Glyph name="refuse" />
              <span className="who-k">Ministry of Social and Family Development</span>
              <h3 className="who-t">The resident who has decided no</h3>
              <p className="who-b">
                Officers meet elderly residents who cannot follow the process and residents who
                simply will not budge. You cannot rehearse that against a colleague being polite
                to you &mdash; so the avatar refuses to cooperate, and gets louder when it is
                talked over.
              </p>
            </article>

            <article className="who">
              <Glyph name="refund" />
              <span className="who-k">Yellow Ribbon Singapore</span>
              <h3 className="who-t">The customer demanding a refund</h3>
              <p className="who-b">
                Preparing for retail work on the other side of the gate. Acknowledge the
                complaint, check the receipt, explain the policy without hiding behind it, offer
                the remedy &mdash; wrong order and the customer stays angry, which is the honest
                outcome and the reason it works.
              </p>
            </article>
          </div>

          <p className="section-lede rise section-tail" style={{ "--rd": "0.18s" }}>
            <Link className="card-link" to="/work" hash="singapore">Read the deployments</Link>
          </p>
        </section>

        {/* ---------- how a session goes ---------- */}

        {/* Six, what it does —
             is testable now rather than a set of claims to take on trust. */}
        <section className="section" id="how">
          <div className="section-head rise">
            <span className="eyebrow">How a session goes</span>
            <h2 className="section-title">Your trainers set the case. <em>The avatar gives the repetitions</em>.</h2>
            <p className="section-lede">
              A colleague playing an angry customer will go easy on you, because they are
              being kind. The avatar does not, so trainers can spend their time on the people
              who need them.
            </p>
          </div>

          <ol className="steps steps--try">
            <li className="step rise">
              <h3 className="step-t">It commits to the character</h3>
              <p className="step-b">
                Vague when a nervous patient would be vague, stubborn when a stubborn person
                would be stubborn. No menu of options, no right answer to click &mdash; you have
                to actually run the conversation.
              </p>
            </li>
            <li className="step rise" style={{ "--rd": "0.06s" }}>
              <h3 className="step-t">It will not be talked round</h3>
              <p className="step-b">
                Handle it badly and it escalates. It settles only when the right things are said
                in the right order, which means a bad attempt <em>feels</em> like a bad attempt
                instead of ending in polite applause.
              </p>
            </li>
            <li className="step rise" style={{ "--rd": "0.12s" }}>
              <h3 className="step-t">It is watching you</h3>
              <p className="step-b">
                What it grades is not only what you said but how you said it &mdash; where you
                looked, where you hurried, where you backed off when it pushed.
              </p>
            </li>
            <li className="step rise" style={{ "--rd": "0.18s" }}>
              <h3 className="step-t">The face is not animated</h3>
              <p className="step-b">
                Nobody scripted the anger, the hesitation, or the moment it softens. The same
                intelligence choosing the words chooses the expression behind them.
              </p>
            </li>
            <li className="step rise" style={{ "--rd": "0.24s" }}>
              <h3 className="step-t">Then it changes who it is</h3>
              <p className="step-b">
                Same session, new person. The patient becomes the teacher &mdash; a far more
                useful critic than someone who watched from the back of the room.
              </p>
            </li>
            <li className="step rise" style={{ "--rd": "0.30s" }}>
              <h3 className="step-t">It names what you never asked</h3>
              <p className="step-b">
                Not a score. What you asked, what you could have asked instead, and the questions
                that never came up at all &mdash; while it is still fresh enough to remember why
                you did not ask them.
              </p>
            </li>
          </ol>
        </section>


        {/* ---------- the face ---------- */}
        <section className="section" id="face">
          <div className="section-head rise">
            <span className="eyebrow">The part we are proudest of</span>
            <h2 className="section-title">Nobody animates <em>any of this</em>.</h2>
            <p className="section-lede">
              Most talking-head systems are a puppet: someone builds the expressions in advance
              and the software picks one off a shelf. That is why they feel uncanny &mdash; the
              face is always a beat behind the meaning.
            </p>
          </div>

          <div className="cards cards--two rise">
            <article className="card">
              <Glyph name="expression" />
              <span className="card-kicker">The difference</span>
              <h3 className="card-title">The AI chooses the expression</h3>
              <p className="card-body">
                The same intelligence choosing the words chooses the face behind them &mdash;
                when to look away, when to soften, when to stay angry. Which is why people forget
                they are talking to software and start behaving as though it is real.
              </p>
            </article>
            <article className="card">
              <Glyph name="anyface" />
              <span className="card-kicker">Setup</span>
              <h3 className="card-title">Any face, no modelling</h3>
              <p className="card-body">
                You are not commissioning a character. Give it a face and it speaks, lip-synced,
                in the language the person in front of it actually uses.
              </p>
            </article>
          </div>

          {/* Two, not four. "1 browser tab" and "2 characters" are facts about the
              figure they made it read as one of them. */}
          <div className="numbers numbers--two rise section-block" style={{ "--rd": "0.12s" }}>
            <div className="num"><span className="num-v">&lt;500<span className="num-u">ms</span></span><span className="num-k">before it answers you</span></div>
            <div className="num"><span className="num-v">0</span><span className="num-k">expressions animated by hand</span></div>
          </div>
        </section>

        {/* ---------- pricing ----------
            One all-in rate, with a whole session priced beside it, so the reader sees
            both the per-minute figure and what a real session costs. */}
        <SpeaksLocal lede="Trainees practise with patients and customers who talk like the ones they will meet: same accent, same phrasing, same way of going round the point. Press play." />

        <section className="section" id="pricing">
          <div className="section-head rise">
            <span className="eyebrow">Pricing</span>
            <h2 className="section-title">&#8377;9.50 a minute<LocalPrice />, <em>everything included</em>.</h2>
            <p className="section-lede">
              We ran the same practice conversations through several combinations of speech
              recognition, AI model and voice. This one gave the best mix of understanding,
              reply speed and natural voice for the cost, so it is our standard setup.
            </p>
          </div>

          <div className="numbers numbers--two rise" style={{ "--rd": "0.06s" }}>
            <div className="num"><span className="num-v">&#8377;9.50</span><span className="num-k">per minute of conversation</span></div>
            <div className="num"><span className="num-v">&#8377;142.50</span><span className="num-k">for a 15-minute practice session<LocalPrice minutes={15} /></span></div>
          </div>
          <p className="section-lede rise section-tail" style={{ "--rd": "0.08s" }}>
            Prices are subject to change as per configuration. Local-currency figures are a
            guide at today&rsquo;s rate; the rupee price is the price.
          </p>

          <div className="cards cards--two rise section-block" style={{ "--rd": "0.12s" }}>
            <article className="card">
              <span className="card-kicker">In the price</span>
              <h3 className="card-title">Hears, thinks, speaks</h3>
              <p className="card-body">
                Speech recognition and voice by Soniox, and the AI by Gemini 3.1 Flash Lite.
                No separate charge for any of them.
              </p>
            </article>
            <article className="card">
              <span className="card-kicker">Also in the price</span>
              <h3 className="card-title">Every session recorded</h3>
              <p className="card-body">
                A recording and transcript of each session, so trainers can go back to the
                moment it turned.
              </p>
            </article>
          </div>
        </section>

        {/* ---------- limits and the founder's note ----------
            FOUNDER QUOTE: placeholder wording, to be replaced by the founder's own. */}
        <section className="section" id="limits">
          <div className="section-head rise">
            <span className="eyebrow">What it won&rsquo;t do</span>
            <h2 className="section-title">It prepares people. <em>It doesn&rsquo;t replace them</em>.</h2>
            <p className="section-lede">
              It doesn&rsquo;t do physical examinations or replace your trainers&rsquo;
              judgement. Trainers write or approve each case and its scoring, and coach the
              people the avatar could not reach.
            </p>
          </div>
          <div className="quotes">
            <figure className="quote rise" style={{ "--rd": "0.06s" }}>
              <span className="quote-mark" aria-hidden="true">&ldquo;</span>
              <blockquote>
                <p>
                  We built the avatar because role-play only works when the other side
                  doesn&rsquo;t go easy on you. A trainer is kind by nature. The avatar holds the
                  line, so the first hard conversation stops being with a real person.
                </p>
              </blockquote>
              <figcaption className="quote-by">
                <span>
                  <span className="quote-name">Founder</span>
                  <span className="quote-role">Voxio Agents</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="section cta">
          <div className="section-head rise">
            <h2 className="section-title">Which conversation do your people <em>dread</em>?</h2>
            <p className="section-lede">
              Tell us, and we will build the character for it and let you sit across from it.
              If it isn&rsquo;t useful, say so &mdash; we won&rsquo;t chase you.
            </p>
          </div>
          <div className="cta-actions rise" style={{ "--rd": "0.08s" }}>
            <Link className="btn btn-solid" to="/contact">Book a demo</Link>
            <Link className="btn btn-ghost" to="/work" hash="singapore">Read the deployments</Link>
          </div>
        </section>
      <ProductCross current="avatar" />
      <SiteFooter />

      </div>
    </>
  )
}

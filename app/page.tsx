const proposals = [
  {
    number: "01",
    category: "Safety practice",
    title: "Incident reporting for deployed AI systems",
    summary:
      "A common baseline for recording, escalating, and learning from material AI incidents.",
    status: "Draft concept",
    tone: "amber",
  },
  {
    number: "02",
    category: "Human agency",
    title: "Meaningful notice in high-impact decisions",
    summary:
      "What people should be told when an AI system materially shapes a consequential decision.",
    status: "Discussion",
    tone: "blue",
  },
  {
    number: "03",
    category: "Security",
    title: "Secure release practices for AI agents",
    summary:
      "Proposed controls for testing permissions, tool access, and rollback before deployment.",
    status: "Expert review",
    tone: "green",
  },
];

const stages = [
  ["01", "Propose", "Start with a clear problem, a proposed standard, and the evidence behind it."],
  ["02", "Discuss", "Invite public comment, surface trade-offs, and make unresolved concerns visible."],
  ["03", "Review", "Bring legal, technical, security, and affected-community perspectives together."],
  ["04", "Decide", "Publish the final text and voting rules before an accountable community vote."],
  ["05", "Implement", "Release a versioned standard with practical guidance and a public change history."],
];

function Mark({ small = false }: { small?: boolean }) {
  return (
    <span className={small ? "brand-mark brand-mark-small" : "brand-mark"} aria-hidden="true">
      <span>LF</span>
    </span>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Legem Ferre home">
          <Mark />
          <span className="brand-name">LEGEM <i>FERRE</i></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/standards">Standards</a>
          <a href="#process">How it works</a>
          <a href="#principles">Principles</a>
        </nav>
        <a className="header-link" href="/launch">Launch app <Arrow diagonal /></a>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot" /> AN OPEN STANDARDS COMMONS</div>
            <h1>AI moves fast.<br /><em>Our principles</em><br />can move with it.</h1>
            <p className="hero-intro">
              A place for legal, technical, and public-interest experts to shape
              practical standards for AI—openly, independently, and together.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#process">See how it works <Arrow /></a>
              <a className="text-link" href="/standards">Explore the standards <Arrow /></a>
            </div>
            <div className="hero-note">
              <span className="note-rule" />
              Voluntary standards. Public process. Human accountability.
            </div>
          </div>

          <div className="hero-visual" aria-label="Illustration of an open, versioned standards process">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="orbit-center"><Mark /></div>
            <div className="orbit-node node-propose"><span className="node-symbol">＋</span><small>PROPOSE</small></div>
            <div className="orbit-node node-review"><span className="node-symbol">⌕</span><small>REVIEW</small></div>
            <div className="orbit-node node-decide"><span className="node-symbol">✓</span><small>DECIDE</small></div>
            <div className="orbit-node node-release"><span className="node-symbol">↗</span><small>RELEASE</small></div>
            <div className="visual-caption"><span className="caption-line" /> A shared process, built to be inspected.</div>
            <div className="visual-index">PROCESS / 001</div>
          </div>
        </div>
        <div className="hero-bottom">
          <span>INDEPENDENT BY DESIGN</span><span className="bottom-separator" />
          <span>OPEN BY DEFAULT</span><span className="bottom-separator" />
          <span>MADE FOR REAL-WORLD ADOPTION</span>
        </div>
      </section>

      <section className="thesis section-wrap" id="principles">
        <div className="section-label"><span>01</span> THE CASE FOR A COMMONS</div>
        <div className="thesis-content">
          <h2>AI is global.<br /><em>Good governance should be shareable.</em></h2>
          <div className="thesis-body">
            <p>
              Laws remain essential, but they move through national processes shaped by
              different priorities and timelines. A public, independent community can
              help develop clear safeguards that people and organizations can adopt
              across borders.
            </p>
            <p className="quiet-copy">
              Legem Ferre does not make law or replace public institutions. It gives
              experts and concerned communities a transparent way to propose, challenge,
              improve, and maintain voluntary standards.
            </p>
            <a className="text-link dark-link" href="#process">Our approach <Arrow /></a>
          </div>
        </div>
      </section>

      <section className="standards-section" id="standards">
        <div className="section-wrap">
          <div className="section-topline">
            <div>
              <div className="section-label"><span>02</span> THE WORK, IN THE OPEN</div>
              <h2>Standards are <em>living work.</em></h2>
            </div>
            <p>Every proposal has a visible status, a reasoned record, and a path to revision.</p><a className="text-link dark-link" href="/standards">Open the standards catalogue <Arrow /></a>
          </div>
          <div className="proposal-list">
            {proposals.map((proposal) => (
              <article className="proposal-card" key={proposal.number}>
                <span className="proposal-number">{proposal.number}</span>
                <div className="proposal-main">
                  <div className="proposal-category">{proposal.category}</div>
                  <h3>{proposal.title}</h3>
                  <p>{proposal.summary}</p>
                </div>
                <div className="proposal-meta">
                  <span className={`status-pill status-${proposal.tone}`}><i />{proposal.status}</span>
                  <span className="version-note">Illustrative example</span>
                </div>
                <span className="proposal-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
          <p className="demo-disclaimer">
            These are illustrative proposal concepts, not adopted standards or live community activity.
          </p>
        </div>
      </section>

      <section className="process-section section-wrap" id="process">
        <div className="process-heading">
          <div className="section-label"><span>03</span> FROM IDEA TO IMPLEMENTATION</div>
          <h2>A process people<br /><em>can trust and trace.</em></h2>
          <p>AI can help people think and work. People stay responsible for every decision.</p>
        </div>
        <div className="process-list">
          {stages.map(([number, title, description]) => (
            <article className="process-step" key={number}>
              <span className="step-number">{number}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
              <Arrow />
            </article>
          ))}
        </div>
      </section>

      <section className="trust-section">
        <div className="section-wrap trust-grid">
          <div>
            <div className="section-label"><span>04</span> TRUST IS A PRACTICE</div>
            <h2>Show the work.<br /><em>Keep the record.</em></h2>
          </div>
          <div className="trust-points">
            <div className="trust-point"><span>↳</span><p><strong>Every change has a history.</strong> Standards are versioned, attributable, and easy to compare.</p></div>
            <div className="trust-point"><span>↳</span><p><strong>Every interest is disclosed.</strong> Affiliations and conflicts are visible before decisions are made.</p></div>
            <div className="trust-point"><span>↳</span><p><strong>AI supports, never certifies.</strong> AI-generated analysis links back to sources and remains open to correction.</p></div>
          </div>
        </div>
      </section>

      <section className="participate-section section-wrap" id="participate">
        <div className="participate-card">
          <div className="participate-orbit" aria-hidden="true"><div><Mark small /></div></div>
          <div className="participate-copy">
            <div className="section-label"><span>05</span> HELP SHAPE WHAT COMES NEXT</div>
            <h2>Better standards<br />start with <em>better questions.</em></h2>
            <p>
              The public proposal and governance process are in development. This
              protected preview is for review only; the examples are illustrative,
              and account participation is not open yet.
            </p>
            <a className="button button-light" href="/standards">
              Browse standards <Arrow />
            </a>
            <a className="text-link participate-github" href="https://github.com/lawgic-ally/legemferre.ai">Follow the project on GitHub <Arrow diagonal /></a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top"><Mark small /><span className="brand-name">LEGEM <i>FERRE</i></span></a>
        <p>Voluntary standards for a technology that affects us all.</p>
        <div className="footer-links"><a href="#principles">Principles</a><a href="#process">Process</a><a href="https://github.com/lawgic-ally/legemferre.ai">GitHub <Arrow diagonal /></a></div>
        <span className="copyright">© 2026 LEGEM FERRE · A PUBLIC-INTEREST PROJECT</span>
      </footer>
    </main>
  );
}

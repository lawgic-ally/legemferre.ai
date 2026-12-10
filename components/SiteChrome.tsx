const Arrow = ({ diagonal = false }: { diagonal?: boolean }) => (
  <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>
);

function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <span className={small ? "brand-mark brand-mark-small" : "brand-mark"} aria-hidden="true">
      <span>LF</span>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="Legem Ferre home">
        <BrandMark />
        <span className="brand-name">LEGEM <i>FERRE</i></span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="/standards">Standards</a>
        <a href="/discussions">Discussions</a>
        <a href="/governance">Governance</a>
        <a href="/process">Process board</a>
        <a href="/#principles">Principles</a>
      </nav>
      <a className="header-link" href="/launch">Launch app <Arrow diagonal /></a>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="brand footer-brand" href="/">
        <BrandMark small />
        <span className="brand-name">LEGEM <i>FERRE</i></span>
      </a>
      <p>Voluntary standards for a technology that affects us all.</p>
      <div className="footer-links">
        <a href="/governance">Governance</a>
        <a href="/discussions">Discussions</a>
        <a href="/developers">Developer API</a>
        <a href="/#principles">Principles</a>
        <a href="/#process">Process</a>
        <a href="https://github.com/lawgic-ally/legemferre.ai">GitHub <Arrow diagonal /></a>
      </div>
      <span className="copyright">© 2026 LEGEM FERRE · A PUBLIC-INTEREST PROJECT</span>
    </footer>
  );
}

const milestones = [
  {
    number: "01",
    title: "Rendering foundation",
    description: "Scene graph, geometry primitives, and deterministic SVG output.",
    state: "In progress",
  },
  {
    number: "02",
    title: "Hero character",
    description:
      "One carefully art-directed chibi character, built entirely from code.",
    state: "Next",
  },
  {
    number: "03",
    title: "Controlled variation",
    description: "Reusable parts, compatible combinations, and reproducible seeds.",
    state: "Planned",
  },
] as const;

export default function App() {
  return (
    <main className="studio-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="ChibiForge home">
          <span className="brand-mark" aria-hidden="true">
            CF
          </span>
          <span>ChibiForge</span>
        </a>
        <span className="status-pill">
          <span className="status-dot" />
          Architecture approved
        </span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">A procedural 2D art engine</p>
          <h1 id="hero-title">
            Art, <span>engineered.</span>
          </h1>
          <p className="hero-description">
            A small digital art studio expressed as software. Build expressive,
            game-ready illustrations from reusable geometry, deliberate art direction,
            and deterministic systems.
          </p>
          <div className="hero-meta">
            <span>CODE-FIRST</span>
            <span>DETERMINISTIC</span>
            <span>STYLE-LED</span>
          </div>
        </div>

        <div className="preview-panel" aria-label="Character preview placeholder">
          <div className="preview-grid" aria-hidden="true" />
          <div className="preview-orbit orbit-one" aria-hidden="true" />
          <div className="preview-orbit orbit-two" aria-hidden="true" />
          <div className="preview-core" aria-hidden="true">
            <span>CF</span>
          </div>
          <div className="preview-caption">
            <span className="preview-caption-label">WORKSHOP STATUS</span>
            <strong>Foundations first.</strong>
            <span>Character renderer not yet implemented</span>
          </div>
        </div>
      </section>

      <section className="milestones" aria-labelledby="milestones-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The build sequence</p>
            <h2 id="milestones-title">From geometry to character.</h2>
          </div>
          <span className="section-index">CHIBIFORGE / 0.1</span>
        </div>

        <div className="milestone-grid">
          {milestones.map((milestone) => (
            <article className="milestone-card" key={milestone.number}>
              <span className="milestone-number">{milestone.number}</span>
              <div>
                <h3>{milestone.title}</h3>
                <p>{milestone.description}</p>
              </div>
              <span className="milestone-state">{milestone.state}</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>CHIBIFORGE ENGINE / DEVELOPMENT BUILD</span>
        <span>Built with intent. Rendered with precision.</span>
      </footer>
    </main>
  );
}

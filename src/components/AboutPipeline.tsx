const stages = [
  { title: 'Discover', description: 'Find the audience, insight, and opportunity.' },
  { title: 'Create', description: 'Shape the strategy and build the campaign.' },
  { title: 'Launch', description: 'Bring the work to market across the right channels.' },
  { title: 'Optimize', description: 'Learn from results and scale what works.' },
];

export default function AboutPipeline() {
  return (
    <div className="about-pipeline" aria-labelledby="about-pipeline-title">
      <div className="about-pipeline-heading">
        <span className="eyebrow">How We Work</span>
        <h3 id="about-pipeline-title">A clear path from idea to impact.</h3>
      </div>
      <div className="pipeline-flow">
        <div className="pipeline-rail" aria-hidden="true" />
        <span className="pipeline-file" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M6.75 3.75h7.5l4.5 4.5v12h-12z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M14.25 3.75v4.5h4.5M9.75 12h6M9.75 15.75h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <ol className="pipeline-stages">
          {stages.map((stage, index) => (
            <li className="pipeline-stage" key={stage.title}>
              <span className="pipeline-node" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="pipeline-stage-content">
                <span className="pipeline-stage-label">Stage {String(index + 1).padStart(2, '0')}</span>
                <h4>{stage.title}</h4>
                <p>{stage.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

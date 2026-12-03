import { Link, Navigate, useParams } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import { SERVICES, EVENT_OFFER, EVENT_TYPES, serviceBySlug, imgUrl } from '../data/services';
import { Bolt } from '../ui';
import { useUi } from '../uiContext';

export default function ServicePage({ slug }: { slug?: string }) {
  const params = useParams();
  const service = serviceBySlug(slug ?? params.slug);
  const { openModal, openMenu } = useUi();
  if (!service) return <Navigate to="/" replace />;

  const serviceIndex = SERVICES.indexOf(service);
  const others = [1, 2, 3].map((offset) => SERVICES[(serviceIndex + offset) % SERVICES.length]);

  return (
    <div className="service-page">
      <header className="top service-top">
        <Link className="logo" to="/" aria-label="The Flash Marketing home">
          <Bolt />THE FLASH
        </Link>
        <nav className="acts" aria-label="Main navigation">
          <a href="#" onClick={(e) => { e.preventDefault(); openModal(); }}><i></i>LET&rsquo;S TALK</a>
          <a href="#" onClick={(e) => { e.preventDefault(); openMenu(); }}>MENU<b></b></a>
        </nav>
      </header>

      <main>
        <section className="service-hero">
          <div className="service-container">
            <Link className="service-back" to="/" state={{ scrollTo: 'services' }}>
              <span aria-hidden="true">←</span> Back to services
            </Link>
            <div className="service-hero-grid">
              <div className="service-hero-copy">
                <p className="service-kicker"><span>OUR SERVICES</span><span>{service.n} / 09</span></p>
                <h1>{service.title}</h1>
                <p className={`service-intro${service.slug === 'video-production' ? ' service-intro-featured' : ''}`}>{service.line}</p>
                <div className="service-hero-actions">
                  <button className="pill solid" type="button" onClick={openModal}>Let&rsquo;s talk about your project <span aria-hidden="true">→</span></button>
                  <Link to="/" state={{ scrollTo: 'services' }}>Explore all services <span aria-hidden="true">↓</span></Link>
                </div>
              </div>
              <figure className="service-visual">
                <img
                  src={imgUrl(service.img)}
                  alt={service.title}
                  width={1920}
                  height={1280}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
                <figcaption><span>THE FLASH</span><span>{service.n} — 09</span></figcaption>
              </figure>
            </div>
            <div className="service-scroll-cue"><span>BUILT AROUND YOUR NEXT BIG MOVE</span><span aria-hidden="true">↓</span></div>
          </div>
        </section>

        {service.event ? (
          <>
            <section className="service-content">
              <div className="service-container">
                <div className="service-section-heading">
                  <p className="service-label">WHAT WE OFFER</p>
                  <h2>Every detail, thoughtfully handled.</h2>
                </div>
                <div className="service-feature-grid">
                  {EVENT_OFFER.map((item, index) => (
                    <article className="service-feature" key={item}>
                      <span className="service-feature-number">{String(index + 1).padStart(2, '0')}</span>
                      <h3>{item}</h3>
                    </article>
                  ))}
                </div>
              </div>
            </section>
            <section className="service-content service-types">
              <div className="service-container">
                <div className="service-section-heading">
                  <p className="service-label">EVENT TYPES</p>
                  <h2>Tailored experiences for every occasion.</h2>
                </div>
                <div className="service-type-grid">
                  {EVENT_TYPES.map(([title, description], index) => (
                    <article className="service-type" key={title}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <div><h3>{title}</h3><p>{description}</p></div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : service.features ? (
          <section className="service-content">
            <div className="service-container">
              <div className="service-section-heading">
                <p className="service-label">WHAT WE DO</p>
                <h2>Everything you need to move forward.</h2>
              </div>
              <div className="service-feature-grid">
                {service.features.map((item, index) => (
                  <article className="service-feature" key={item}>
                    <span className="service-feature-number">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{item}</h3>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="service-related">
          <div className="service-container">
            <div className="service-related-heading">
              <div>
                <p className="service-label">MORE FROM THE FLASH</p>
                <h2>Good work works better together.</h2>
              </div>
              <Link to="/" state={{ scrollTo: 'services' }}>View all services <span aria-hidden="true">→</span></Link>
            </div>
            <div className="service-related-grid">
              {others.map((item) => (
                <Link className="service-related-card" to={item.path} key={item.slug}>
                  <img src={imgUrl(item.img)} alt="" width={1920} height={1280} loading="lazy" decoding="async" />
                  <div><span>{item.n} / 09</span><h3>{item.title}</h3><span className="service-card-arrow" aria-hidden="true">↗</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="service-cta">
          <div className="service-container">
            <div className="service-cta-card">
              <span className="service-label">READY WHEN YOU ARE</span>
              <h2>Let&rsquo;s make your next move count.</h2>
              <p>Let&rsquo;s build a marketing strategy that delivers real, measurable results. Book your free consultation today.</p>
              <button className="pill solid" type="button" onClick={openModal}>Book Free Consultation <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

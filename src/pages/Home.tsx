import { useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import AboutPipeline from '../components/AboutPipeline';
import ContactSection from '../components/ContactSection';
import SiteFooter from '../components/SiteFooter';
import { SERVICES, CASE_STUDIES, imgUrl } from '../data/services';

function scrollToId(id: string, behavior: ScrollBehavior = 'smooth') {
  document.getElementById(id)?.scrollIntoView({ behavior });
}

export default function Home() {
  const location = useLocation();

  useLayoutEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    if (state?.scrollTo) scrollToId(state.scrollTo, 'instant');
  }, [location.state]);

  return (
    <>
      <Hero />

      <section className="block" id="services">
        <div className="wrap">
          <span className="eyebrow">What We Do</span>
          <h2>Services That Spark Growth</h2>
          <p className="lede">Comprehensive digital marketing solutions designed to accelerate your business.</p>
          <div className="stats">
            <div><div className="num">500+</div><div className="lab">Clients Served</div></div>
            <div><div className="num">10x</div><div className="lab">Average ROI</div></div>
            <div><div className="num">98%</div><div className="lab">Client Retention</div></div>
          </div>
          <div className="svc-grid">
            {SERVICES.map((s) => (
              <Link
                className="svc-card"
                to={s.path}
                key={s.slug}
                aria-label={`${s.title}: ${s.line}`}
              >
                <span className="svc-card-default">
                  <img src={imgUrl(s.img)} alt="" width={1920} height={1280} loading="lazy" decoding="async" />
                  <span className="svc-card-shade" aria-hidden="true" />
                  <span className="svc-card-meta">
                    {s.event ? <span className="tag">Premium Service</span> : <span>{s.n} / 09</span>}
                  </span>
                  <span className="svc-card-watermark" aria-hidden="true">{s.n}</span>
                  <span className="svc-card-title">
                    <strong>{s.title}</strong>
                    <span>Select to explore.</span>
                  </span>
                </span>
                <span className="svc-card-hover">
                  <span className="svc-card-description">{s.line}</span>
                  <span className="svc-card-hover-meta">
                    <strong>{s.title}</strong>
                    <span>Explore service <span aria-hidden="true">→</span></span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block" id="about">
        <div className="wrap">
          <span className="eyebrow">About Us</span>
          <h2>We Move at the Speed of Light</h2>
          <div className="about-copy">
            <p>The Flash Marketing is a performance-driven digital agency that transforms brands into market leaders. We combine creative excellence with data-driven precision to deliver results that matter.</p>
            <p>Our team of experts specializes in crafting bespoke strategies that align with your business goals, ensuring every campaign delivers measurable impact and sustainable growth.</p>
          </div>
          <AboutPipeline />
          <div className="bullets"><span>✓ Fast Execution</span><span>✓ Precision Targeting</span><span>✓ Proven Results</span></div>
          <div className="statband">
            <div><div className="num">5+</div><div className="lab">Years of Experience</div></div>
            <div><div className="num">200M+</div><div className="lab">Ad Spend Managed</div></div>
            <div><div className="num">50+</div><div className="lab">Team Members</div></div>
            <div><div className="num">15+</div><div className="lab">Industry Awards</div></div>
          </div>
        </div>
      </section>

      <section className="block" id="results">
        <div className="wrap">
          <span className="eyebrow">Case Studies</span>
          <h2>Results That Speak Volumes</h2>
          <div className="case-grid">
            {CASE_STUDIES.map((c) => (
              <article className="case-card" key={c.who}>
                <span className="tag">{c.tag}</span>
                <div className="big">{c.big}</div>
                <div className="who">{c.who}</div>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />

      <SiteFooter />
    </>
  );
}

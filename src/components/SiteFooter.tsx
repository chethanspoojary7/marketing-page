import { Link } from 'react-router-dom';
import { SERVICES } from '../data/services';
import { Bolt } from '../ui';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer-main">
          <div className="site-footer-brand">
            <Link className="site-footer-logo" to="/" aria-label="The Flash Marketing home">
              <Bolt /> <span>THE FLASH</span>
            </Link>
            <p>Creative thinking. Data-led growth. Marketing that moves your business forward.</p>
          </div>

          <nav className="site-footer-sitemap" aria-label="Footer sitemap">
            <div className="site-footer-column">
              <h2>Explore</h2>
              <Link to="/" state={{ scrollTo: 'services' }}>Services</Link>
              <Link to="/" state={{ scrollTo: 'about' }}>About us</Link>
              <Link to="/" state={{ scrollTo: 'results' }}>Case studies</Link>
              <Link to="/" state={{ scrollTo: 'contact' }}>Contact</Link>
            </div>
            <div className="site-footer-column">
              <h2>Services</h2>
              {SERVICES.map((service) => (
                <Link to={service.path} key={service.slug}>{service.title}</Link>
              ))}
            </div>
          </nav>

          <div className="site-footer-newsletter">
            <h2>Stay in the loop</h2>
            <p>Get occasional notes on ideas, campaigns, and what&rsquo;s next.</p>
            <form>
              <fieldset disabled>
                <label className="visually-hidden" htmlFor="footer-newsletter-email">Email address</label>
                <input id="footer-newsletter-email" type="email" placeholder="Your email address" />
                <button type="submit" aria-label="Join the newsletter">→</button>
              </fieldset>
            </form>
            <p className="site-footer-newsletter-note">
              Newsletter signup is not connected yet. No subscription will be saved.
            </p>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© 2026 The Flash Marketing. All rights reserved.</span>
          <div className="site-footer-meta">
            <span className="site-footer-status"><i aria-hidden="true" />Site online</span>
            <span>Locale <strong>EN</strong></span>
          </div>
        </div>
      </div>
    </footer>
  );
}

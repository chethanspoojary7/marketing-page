import { Bolt } from '../ui';
import { useUi } from '../uiContext';

export default function ContactSection() {
  const { openModal } = useUi();

  return (
    <section className="block contact-block" id="contact">
      <div className="wrap">
        <span className="eyebrow">Contact Us</span>
        <h2>Let&rsquo;s make your next move count.</h2>
        <p className="lede">Tell us what you&rsquo;re working toward. We&rsquo;ll help you find the right way to get there.</p>
        <div className="contact-grid">
          <article className="contact-company">
            <div className="contact-company-name"><Bolt /><span>THE FLASH MARKETING</span></div>
            <p className="contact-company-copy">A performance-driven digital agency combining creative excellence with data-led strategy to help brands grow.</p>
            <div className="contact-capabilities">
              <span className="contact-label">WHAT WE BRING</span>
              <ul>
                <li>Brand and creative</li>
                <li>Digital campaigns</li>
                <li>Analytics and optimization</li>
              </ul>
            </div>
          </article>
          <article className="contact-invite">
            <span className="contact-label">START A CONVERSATION</span>
            <h3>Have a project in mind?</h3>
            <p>The inquiry form is unavailable until a contact inbox is configured. No messages can be sent right now.</p>
            <button className="pill solid" type="button" onClick={openModal} aria-haspopup="dialog">
              View form status <span aria-hidden="true">→</span>
            </button>
            <span className="contact-form-note">No message will be sent.</span>
          </article>
        </div>
      </div>
    </section>
  );
}

import Link from 'next/link';

/** The two start actions on the dark contact card: create an account, or explore without signing in. */
export default function ContactForm() {
  return (
    <div className="contact__form">
      <div className="contact__send contact__wide">
        <Link className="m-btn-3" href="/login/">
          <span className="m-btn__label">Create free account</span>
          <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 12 12 4M5.5 4H12v6.5" />
          </svg>
        </Link>
        {" "}
        <Link className="m-btn-2" href="/dashboard/?explore=1">
          <span className="m-btn__label">Explore without signing in</span>
        </Link>
      </div>
      <p className="contact__status m-text-5 contact__wide">Free for students. No card needed. Credits have no cash value.</p>
    </div>
  );
}

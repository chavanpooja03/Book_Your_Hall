import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <p className="eyebrow">A place for your special day</p>
          <h1 id="hero-title">Celebrate together at RadhaKrishnan Mangal Karyalay</h1>
          <p className="hero-copy">
            A welcoming setting for weddings and meaningful celebrations. Explore
            the hall and get in touch to plan your event.
          </p>
          <a className="button button-primary" href="#venue">
            Discover the venue
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-art-label">Your celebration begins here</span>
        </div>
      </section>

      <section className="content-section" id="venue" aria-labelledby="venue-title">
        <div className="section-heading">
          <p className="eyebrow">Make it memorable</p>
          <h2 id="venue-title">A space to bring everyone together</h2>
          <p>
            We are preparing the hall details, facilities, and photo gallery.
            Please check back soon for more information.
          </p>
        </div>
      </section>

      <section className="availability-band" id="availability" aria-labelledby="availability-title">
        <div>
          <p className="eyebrow">Planning ahead?</p>
          <h2 id="availability-title">Find a date for your celebration</h2>
          <p>Explore available dates and choose the session that suits your event.</p>
          <Link className="button button-primary availability-cta" href="/availability">
            Check Availability <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}

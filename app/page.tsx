import { ACTIVITIES, SITE } from "@/lib/content";
import { Dining } from "@/components/Dining";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Drain, Rise } from "@/components/Motion";
import { Pic } from "@/components/Pic";
import { Pools } from "@/components/Pools";
import { Rooms } from "@/components/Rooms";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Visit } from "@/components/Visit";

const out = { target: "_blank", rel: "noopener" } as const;

export default function Page() {
  return (
    <>
      <a className="skip" href="#resort">Skip to content</a>
      <Intro />
      <Header />
      <main>
        <Hero />

        <section id="resort" className="sec resort" tabIndex={-1} aria-labelledby="resort-title">
          <div className="resort-head">
            <Rise id="resort-title">A garden big enough to lose the afternoon&nbsp;in.</Rise>
          </div>
          <Drain className="resort-pic">
            <Pic name="aerial" alt="Padma Resort Legian from the air: the pool and gardens beside a long surf beach running to the horizon" sizes="(min-width: 900px) 68vw, 100vw" />
          </Drain>
          <div className="resort-text">
            <p>Padma sits right on Legian Beach, where everyone stops for the sunset. Inside are palms, water and public art. The art market and boutiques are five minutes away on foot.</p>
            <dl>
              <div><dt>of gardens</dt><dd>9.6&nbsp;ha</dd></div>
              <div><dt>swimming pools</dt><dd>5</dd></div>
              <div><dt>from the airport</dt><dd>6&nbsp;km</dd></div>
            </dl>
            <p className="award">Tripadvisor Travelers’ Choice Awards&nbsp;2026</p>
          </div>
        </section>

        <Rooms />
        <Pools />

        <section id="spa" className="sec spa" tabIndex={-1} aria-labelledby="spa-title">
          <div className="spa-text">
            <Rise id="spa-title">Let someone else carry the day.</Rise>
            <p>Body scrubs, facials and traditional massage, inspired by Asian rituals and given by professional therapists.</p>
            <p className="meta"><span>The Spa</span><span>Daily, 9 am – 9 pm</span></p>
            <a className="btn" href={`${SITE.url}/wellness/the-spa.php`} {...out}>Book Your Treatment</a>
          </div>
          <Drain className="spa-main"><Pic name="spa" alt="Two guests having a massage in a bright treatment room with sea-green curtains" sizes="(min-width: 900px) 62vw, 100vw" /></Drain>
          <div className="yoga">
            <Drain className="spa-side" delay={0.2}><Pic name="yoga" alt="Two people practising yoga on a deck facing the sea" sizes="(min-width: 900px) 22vw, 50vw" /></Drain>
            <p><a className="link" href={`${SITE.url}/wellness/yoga.php`} {...out}>Daily Yoga</a>{" "}<br />on the Wantilan Lawn, as morning light comes through the gardens.</p>
          </div>
        </section>

        <section id="activities" className="sec acts" tabIndex={-1} aria-labelledby="acts-title">
          <div className="acts-head">
            <Rise id="acts-title">Bring the kids. Bring your aim.</Rise>
            <p>Something is on every day, from cycling at 6&nbsp;am to games until 9&nbsp;pm.</p>
          </div>
          <ul className="acts-grid">
            {ACTIVITIES.map((a, i) => (
              <li key={a.name}>
                <a href={a.href} {...out}>
                  <Drain delay={(i % 3) * 0.12}><Pic name={a.img} alt={a.alt} sizes="(min-width: 900px) 31vw, 50vw" /></Drain>
                  <strong>{a.name}</strong> <span>{a.when}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Dining />

        <section id="events" className="sec events" tabIndex={-1} aria-labelledby="events-title">
          <Drain className="ev-main"><Pic name="wedding" alt="A couple under a flower arch between rows of chairs in the North Garden" sizes="(min-width: 900px) 58vw, 100vw" /></Drain>
          <div className="ev-head">
            <Rise id="events-title">Say it under the&nbsp;trees.</Rise>
            <p>Garden ceremonies come with planners, a celebrant and a flower arch. Packages start at IDR&nbsp;38,000,000 nett for up to 20&nbsp;guests.</p>
            <a className="btn" href={`${SITE.url}/events/weddings.php`} {...out}>Plan a Wedding</a>
          </div>
          <a className="ev-card" href={`${SITE.url}/events/weddings.php`} {...out}>
            <Drain delay={0.15}><Pic name="wedding-night" alt="Long dinner tables under strings of lights at dusk" sizes="(min-width: 900px) 20vw, 50vw" /></Drain>
            <strong>Receptions</strong> <span>Dinner under the lights</span>
          </a>
          <a className="ev-card" href={`${SITE.url}/events/plumeria.php`} {...out}>
            <Drain delay={0.3}><Pic name="ballroom" alt="The Plumeria Grand Ballroom set in rows beneath large chandeliers" sizes="(min-width: 900px) 20vw, 50vw" /></Drain>
            <strong>Plumeria Ballroom</strong> <span>Up to 600 people</span>
          </a>
        </section>

        <Visit />
      </main>
      <SmoothScroll />
    </>
  );
}

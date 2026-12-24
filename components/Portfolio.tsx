import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore, useRef } from "react";
import {
  MapPin,
  BriefcaseBusiness,
  TrainFront,
  FlaskConical,
  Leaf,
  Mail,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Clock3,
  Pause,
  Play,
  RotateCcw,
  MoveHorizontal,
  Film,
  Camera,
  Mountain,
} from "lucide-react";
import {
  pages,
  url,
  jobs,
  interests,
  github,
  linkedin,
  email,
  type Page,
} from "./profile";
import { Exhibit, brands, models } from "./Exhibit";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
const icons = [MapPin, TrainFront, BriefcaseBusiness, FlaskConical, Leaf, Mail];

const displayTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const modes = ["Auto", "Day", "Night"];
function subscribe(fn: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", fn);
  document.addEventListener("visibilitychange", fn);
  const id = setInterval(fn, 15000);
  return () => {
    clearInterval(id);
    query.removeEventListener("change", fn);
    document.removeEventListener("visibilitychange", fn);
  };
}
function lightingPreference(next?: string) {
  try {
    if (next) localStorage.setItem("tokyoLight", next);
    const value = localStorage.getItem("tokyoLight");
    return value && modes.includes(value) ? value : "Auto";
  } catch {
    return "Auto";
  }
}
const snapshot = () =>
  [
    displayTime.format(new Date()),
    matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "",
    document.hidden ? "hidden" : "",
    lightingPreference(),
  ].join("|");
const initial = () => "--:--|||Auto";
function Social() {
  return (
    <div className="social">
      <a href={github}>
        GitHub <ArrowUpRight />
      </a>
      <a href={linkedin}>
        LinkedIn <ArrowUpRight />
      </a>
      <a href={"mailto:" + email}>
        Email <Mail />
      </a>
    </div>
  );
}
function Choices({
  items,
  value,
  change,
}: {
  items: string[];
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div className="choices">
      {items.map((item, i) => (
        <button key={item} aria-pressed={value === i} onClick={() => change(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}
const site = "https://www.akhilnair.in";
export default function Portfolio({ page }: { page: Page }) {
  const [time, reduce, hidden, saved] = useSyncExternalStore(
    subscribe,
    snapshot,
    initial,
  ).split("|");
  const [mode, setMode] = useState<string>();
  const light = mode || saved;
  const day =
    light === "Day" ||
    (light === "Auto" &&
      Number(time.slice(0, 2)) >= 6 &&
      Number(time.slice(0, 2)) < 18);
  const [stop, pause] = useState(false);
  const still = !!reduce || stop;
  const [web, setWeb] = useState<boolean | null>(null);
  const [live, ready] = useState(false);
  const [job, select] = useState(0);
  const [topic, pick] = useState(0);
  const [photo, turn] = useState(0);
  const [angle, rotate] = useState(0);
  const [orbit, move] = useState(0);
  const drag = useRef(0);

  const home = page === "Home",
    journey = page === "Journey",
    work = page === "Work";
  const exhibit = work ? models[job] : "";
  const title = home
    ? "Akhil Nair · Senior Frontend Engineer in Tokyo"
    : page + " · Akhil Nair";
  const current = jobs[job];
  const [category, heading, body] = interests[topic];
  const life = [
    [
      "Tokyo, Japan",
      "I live in Tokyo. For this portfolio, I built a small version of the city with a train, a riverside neighbourhood and a view of Mount Fuji.",
    ],
    [
      "After dark",
      "I’m always happy to talk about movies. If you’re writing to say hello, send me a film recommendation.",
    ],
  ];
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const gl = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      const mobile = matchMedia("(max-width: 850px)").matches;
      const save = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection?.saveData;
      setWeb(gl && !mobile && !save ? true : gl ? null : false);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    return () => cancelAnimationFrame(id);
  }, []);
  function choose(i: number) {
    select(i);
    rotate(0);
  }
  const description =
    "Akhil Nair, Senior Frontend Engineer at PayPay Card in Tokyo. Frontend architecture, payments and real-time AI on web and mobile.";
  return (
    <div
      className={
        "shell " +
        page +
        (day ? " day" : "") +
        (still ? " still" : "") +
        (live ? " live" : "")
      }
    >
      <Head>
        <link rel="icon" href="/images/logo_light.png" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={site + url(page)} />
        <meta property="og:title" content={title} />
        <meta property="og:image" content={site + "/posters/night.webp"} />
        <meta property="og:url" content={site + url(page)} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Akhil Nair",
              jobTitle: jobs[0].role,
              worksFor: { "@type": "Organization", name: jobs[0].name },
              sameAs: [linkedin, github],
              url: site,
            }),
          }}
        />
      </Head>
      <header>
        <Link className="brand" href="/" onClick={() => move(0)}>
          Akhil Nair
        </Link>
        <nav aria-label="Main">
          {pages.map((p) => (
            <Link
              key={p}
              href={url(p)}
              aria-current={page === p ? "page" : undefined}
              onClick={() => move(0)}
            >
              {p}
            </Link>
          ))}
        </nav>
        <span className="clock">
          <Clock3 /> Tokyo <b>{time}</b>
        </span>
      </header>
      <svg
        width="0"
        height="0"
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden
      >
        <defs>
          <clipPath id="edge" clipPathUnits="objectBoundingBox">
            <path d="M1 0H.7C-.4 .09 .85 .18 .35 .36S.96 .65 .2 .82Q-.21 .96 .45 1H1Z" />
          </clipPath>
        </defs>
      </svg>
      <main>
        <div className="world">
          <div className="poster" />
          <noscript>
            <style>{".tools,.clock{display:none}"}</style>
          </noscript>
          <div
            className="map"
            onPointerDown={(e) => {
              if (e.target instanceof HTMLCanvasElement) {
                drag.current = e.clientX - orbit * 650;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                move(
                  Math.max(
                    -0.34,
                    Math.min(0.34, (e.clientX - drag.current) / 650),
                  ),
                );
            }}
          >
            {web && (
              <Scene
                {...{
                  day,
                  still,
                  hidden,
                  orbit,
                  job,
                  page,
                  angle,
                  exhibit: live ? exhibit : "",
                  ready,
                }}
                fail={() => {
                  ready(false);
                  setWeb(false);
                }}
              />
            )}
          </div>
          {home && (
            <div role="group" className="pins" aria-label="City destinations">
              {pages.slice(1).map((p, i) => {
                const Icon = icons[i + 1];
                return (
                  <Link key={p} id={"pin" + i} href={url(p)}>
                    <Icon />
                    {p}
                  </Link>
                );
              })}
            </div>
          )}
          <div className="tools">
            {web === null ? (
              <button onClick={() => setWeb(true)}>Explore 3D</button>
            ) : (
              live && (
                <button
                  aria-label="Rotate city"
                  onClick={() => move(orbit >= 0.28 ? -0.3 : orbit + 0.15)}
                >
                  <MoveHorizontal />
                  <span>Orbit</span>
                </button>
              )
            )}
            {orbit !== 0 && (
              <button aria-label="Reset city" onClick={() => move(0)}>
                <RotateCcw />
              </button>
            )}
            <button
              aria-label={"Lighting " + light + ", change mode"}
              onClick={() => {
                const next = modes[(modes.indexOf(light) + 1) % 3];
                setMode(next);
                lightingPreference(next);
              }}
            >
              {day ? <Sun /> : <Moon />}
              {light}
            </button>
            <button
              disabled={!!reduce}
              aria-label={
                reduce
                  ? "Reduced motion"
                  : stop
                    ? "Resume motion"
                    : "Pause motion"
              }
              onClick={() => pause(!stop)}
            >
              {still ? <Play /> : <Pause />}
            </button>
          </div>
        </div>
        <section key={page} className="panel">
          {home ? (
            <>
              <div className="intro">
                <div className="kicker">
                  <MapPin /> Tokyo, Japan
                </div>
                <h1>
                  Akhil <br />
                  Nair
                </h1>
                <h2>Senior Frontend Engineer</h2>
                <div className="employer">
                  <BriefcaseBusiness /> PayPay Card
                </div>
                <p>
                  I build payment experiences and real-time AI interfaces for
                  web and mobile.
                </p>
                <div className="status">Open to senior and staff roles</div>
                <div className="actions">
                  <Link className="primary" href="/work">
                    View work <ArrowRight />
                  </Link>
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Résumé <ArrowUpRight />
                  </a>
                </div>
                <Social />
              </div>
            </>
          ) : (
            <>
              <div className="inner">
                <div className="top">
                  <div>
                    <h1>{work ? "Career" : journey ? "My journey" : page}</h1>
                    <h2>
                      {work
                        ? "Experience"
                        : journey
                          ? "From India to Tokyo"
                          : page === "Life"
                            ? "Beyond work"
                            : page === "Lab"
                              ? "Skills and interests"
                              : "Get in touch"}
                    </h2>
                  </div>
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Résumé <ArrowUpRight />
                  </a>
                </div>
                {work && (
                  <div className="career">
                    <div className="companies">
                      {jobs.map((j, i) => {
                        return (
                          <button
                            key={j.name}
                            aria-pressed={job === i}
                            onClick={() => choose(i)}
                          >
                            <span
                              aria-hidden="true"
                              className={"mark logo" + i}
                              style={{
                                backgroundImage:
                                  "url(/brands/" + brands[i] + ".webp)",
                              }}
                            />
                            <span>
                              <b>{j.name}</b>
                              <small>{j.role}</small>
                              <small>{j.dates}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <article aria-live="polite">
                      <h3>
                        {current.link ? (
                          <a href={current.link}>
                            {current.name} <ArrowUpRight />
                          </a>
                        ) : (
                          current.name
                        )}
                      </h3>
                      {current.role}
                      <Exhibit
                        key={exhibit}
                        name={exhibit}
                        company={current.name}
                        angle={angle}
                        rotate={rotate}
                        live={live}
                      />
                      <ul>
                        {current.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </article>
                  </div>
                )}
                {journey && (
                  <>
                    <div className="line">
                      {jobs
                        .map((j, i) => (
                          <button
                            key={j.name}
                            aria-pressed={job === i}
                            onClick={() => choose(i)}
                          >
                            {j.name}
                          </button>
                        ))
                        .reverse()}
                    </div>
                    <article className="prose" aria-live="polite">
                      <small>{current.dates}</small>
                      <h3>{current.title}</h3>
                      <b>
                        {current.role} · {current.name}
                      </b>
                      <p>{current.points.join(" ")}</p>
                    </article>
                    <div className="step">
                      <button
                        disabled={job === 3}
                        onClick={() => choose(job + 1)}
                      >
                        <ArrowLeft />
                        Previous
                      </button>
                      {4 - job} / 4
                      <button disabled={!job} onClick={() => choose(job - 1)}>
                        Next
                        <ArrowRight />
                      </button>
                    </div>
                  </>
                )}
                {page === "Lab" && (
                  <>
                    <Choices
                      items={interests.map((i) => i[0])}
                      value={topic}
                      change={pick}
                    />
                    <article className="prose" aria-live="polite">
                      <FlaskConical />
                      <h3>{heading}</h3>
                      <p>{body}</p>
                      <Link href="/work">
                        {category === "Exploring"
                          ? "My experience"
                          : "See related work"}{" "}
                        <ArrowRight />
                      </Link>
                    </article>
                  </>
                )}
                {page === "Life" && (
                  <>
                    <Choices
                      items={["Tokyo", "Cinema"]}
                      value={photo}
                      change={turn}
                    />
                    <article className="prose" aria-live="polite">
                      {photo ? <Film /> : <Mountain />}
                      <h3>{life[photo][0]}</h3>
                      <p>{life[photo][1]}</p>
                      <Link href="/contact">
                        Say hello <ArrowRight />
                      </Link>
                    </article>
                  </>
                )}
                {page === "Contact" && (
                  <article className="prose">
                    <div className="status">Open to senior and staff roles</div>
                    <h3>Let’s talk.</h3>
                    <p>
                      Have a role in mind, a frontend question or a movie
                      recommendation? I’d love to hear from you.
                    </p>
                    <a className="primary" href={"mailto:" + email}>
                      <Mail />
                      {email}
                    </a>
                    <Social />
                    <div className="social">
                      <a href="https://stackoverflow.com/users/5917783/akhil-nair">
                        Stack Overflow
                      </a>
                      <a href="https://www.instagram.com/akhilxn/">
                        <Camera />
                        Instagram
                      </a>
                      <a href="https://twitter.com/AkhilxNair">Twitter</a>
                    </div>
                  </article>
                )}
                <footer>
                  <Link href="/" onClick={() => move(0)}>
                    <ArrowLeft />
                    Back to city
                  </Link>
                  <div>
                    {pages.slice(1, 5).map((p, i) => {
                      const Icon = icons[i + 1];
                      return (
                        page !== p && (
                          <Link key={p} href={url(p)}>
                            <Icon />
                            {p}
                          </Link>
                        )
                      );
                    })}
                  </div>
                </footer>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

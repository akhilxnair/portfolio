import Head from "next/head";
import Link from "next/link";
import { jobs, email, linkedin, github } from "../components/profile";
export default function Resume() {
  return (
    <main className="resume">
      <Head>
        <title>Akhil Nair · Résumé</title>
      </Head>
      <nav>
        <Link href="/">← Home</Link>
        <a href="/resume.pdf">View original PDF ↗</a>
      </nav>
      <h1>Akhil Nair</h1>
      <h2>Senior Frontend Engineer · Tokyo, Japan</h2>
      <p>
        <a href={"mailto:" + email}>{email}</a> ·{" "}
        <a href={linkedin}>LinkedIn</a> · <a href={github}>GitHub</a>
      </p>
      {jobs.map((j) => (
        <section key={j.name}>
          <h2>{j.name}</h2>
          <strong>
            {j.role} · {j.dates}
          </strong>
          <ul>
            {j.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

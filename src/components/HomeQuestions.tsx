import Link from "next/link";
import styles from "./HomeQuestions.module.css";

export default function HomeQuestions({
  questions,
}: {
  questions: { q: string; a: string }[];
}) {
  return (
    <section className={styles.section} aria-labelledby="questions-heading">
      <div>
        <h2 id="questions-heading">Before you get in touch</h2>
        <p>
          Something else on your mind? <Link href="/contact">Ask us</Link>.
        </p>
      </div>
      <div className={styles.list}>
        {questions.map(({ q, a }, i) => (
          <details key={q} name="home-questions" open={i === 0}>
            <summary>
              <h3>{q}</h3>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

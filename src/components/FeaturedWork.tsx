import Link from "next/link";
import styles from "./FeaturedWork.module.css";

const PROJECTS = [
  {
    name: "Sanmark Luxury",
    line: "An online store for a fashion brand in Lagos.",
    image: "/projects/featured/sanmark.webp",
    href: "/work/sanmark-luxury",
  },
  {
    name: "Lamed Pharmacy",
    line: "Order medicine, send a prescription or find a branch.",
    image: "/projects/featured/lamed.webp",
    href: "https://lamed-pharmacy.vercel.app/",
  },
  {
    name: "NOTGATE",
    line: "A company website for a construction firm.",
    image: "/projects/featured/notgate.webp",
    href: "https://notgate-w6l1.vercel.app/",
  },
  {
    name: "Elowen Living",
    line: "Our design demonstration for a property agency.",
    image: "/projects/featured/elowen.webp",
    href: "/elowen-living",
  },
];

export default function FeaturedWork() {
  return (
    <section className={styles.section} aria-labelledby="work-heading">
      <div className={styles.top}>
        <h2 id="work-heading">See what we have built</h2>
        <p>Open any project and look around.</p>
      </div>
      <ul className={styles.grid}>
        {PROJECTS.map(({ name, line, image, href }) => {
          const away = href.startsWith("http");
          return (
            <li key={name}>
              <Link
                href={href}
                {...(away && { target: "_blank", rel: "noopener noreferrer" })}
              >
                <span className={styles.picture}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="" width={1440} height={810} loading="lazy" />
                </span>
                <span className={styles.caption}>
                  <span>
                    <b>{name}</b>
                    {line}
                    {away && (
                      <span className={styles.hidden}> Opens in a new tab.</span>
                    )}
                  </span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={away ? "M7 17 17 7M9 7h8v8" : "M5 12h14M13 6l6 6-6 6"} />
                  </svg>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className={styles.next}>
        <p>Have something like this in mind?</p>
        <Link href="/contact" className={styles.primary}>
          Talk to us
        </Link>
        <Link href="/what-we-build" className={styles.secondary}>
          See more projects
        </Link>
      </div>
    </section>
  );
}

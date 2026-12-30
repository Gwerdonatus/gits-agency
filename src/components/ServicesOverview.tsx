import Link from "next/link";
import styles from "./ServicesOverview.module.css";

const SERVICES = [
  {
    name: "Custom software",
    href: "/services/custom-software-development",
    line: "For clinics, builders and manufacturers who have outgrown spreadsheets.",
  },
  {
    name: "Websites",
    href: "/services/websites-digital-experiences",
    line: "For hotels, estate agents and brands whose website undersells them.",
  },
  {
    name: "AI automation",
    href: "/services/ai-business-automation",
    line: "For law firms and lenders with more enquiries than time to reply.",
  },
];

export default function ServicesOverview() {
  return (
    <section className={styles.section} aria-labelledby="services-heading">
      <div className={styles.art}>
        <picture>
          <source
            media="(max-width: 899px)"
            srcSet="/services/layered-sphere-wide.webp"
          />
          <img
            src="/services/layered-sphere.webp"
            alt="Sculpture of a sphere built from thin layers, flowing in waves from deep blue to white"
            width={1200}
            height={1330}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
      <div className={styles.body}>
        <h2 id="services-heading">Technology solutions built for growth</h2>
        <p className={styles.intro}>
          We partner with startups, businesses and teams worldwide.
        </p>
        <ul>
          {SERVICES.map(({ name, href, line }) => (
            <li key={href}>
              <Link href={href}>
                <span>
                  <b>{name}</b>
                  {line}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.more}>
          We also build{" "}
          <Link href="/services/internal-tools-crm">
            internal tools and CRMs
          </Link>{" "}
          and <Link href="/services/integrations-apis">integrations</Link>.
        </p>
      </div>
    </section>
  );
}

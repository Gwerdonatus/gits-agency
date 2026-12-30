import Image from "next/image";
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
      <div className={styles.photo}>
        <Image
          src="/about/manifesto-studio.webp"
          alt="Two colleagues reviewing work together on a laptop"
          fill
          sizes="(max-width: 899px) 100vw, 560px"
        />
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

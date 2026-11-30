import Image from "next/image";
import Link from "next/link";
export const metadata = { title: "Sanmark Luxury project | GITS" };
export default function SanmarkProject() {
  return <main className="mx-auto max-w-5xl px-6 pb-20 pt-32">
    <p className="text-sm text-gray-500">Website project</p>
    <h1 className="mt-3 text-4xl font-medium tracking-tight">Sanmark Luxury</h1>
    <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600">A fashion storefront for a Lagos brand, with editorial product imagery, product categories and a shopping journey.</p>
    <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-500">The public website is currently unavailable. Explore the project screenshot below, or check the original website for availability.</p>
    <div className="my-7 flex flex-wrap gap-5 text-sm underline underline-offset-4">
      <a href="https://sanmarkluxury.com/" target="_blank" rel="noopener noreferrer">Check original website</a>
      <Link href="/contact">Discuss a similar project</Link>
      <Link href="/what-we-build">Explore GITS projects</Link>
    </div>
    <a href="/projects/blueprints/sanmark.webp" aria-label="Open full Sanmark Luxury project screenshot">
      <Image src="/projects/blueprints/sanmark.webp" alt="Sanmark Luxury storefront project screenshot" width={1400} height={803} className="h-auto w-full rounded-xl border border-gray-200" priority />
    </a>
  </main>;
}

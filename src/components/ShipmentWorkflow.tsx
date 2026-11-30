import Link from "next/link";
export default function ShipmentWorkflow() {
  return <section className="border-y border-black/10 bg-[#f7f9fc] px-6 py-16">
    <div className="mx-auto max-w-5xl">
      <p className="text-sm text-gray-500">Freight operations example</p>
      <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight text-gray-900">A clearer handoff for shipment paperwork.</h2>
      <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600">Explore a checklist, a named owner and the next action together. The interactive demonstration uses fictional shipments and stores edits in your browser.</p>
      <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600">The proposed US$250 workflow diagnostic examines one handoff and up to five redacted cases. You receive a process map, checklist, measurement plan and a written recommendation. This engagement focuses on your internal process. Our free website audit reviews a public website.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a className="rounded-full bg-black px-5 py-3 text-sm text-white" href="https://gits-shipment-readiness.pages.dev/demo">Try the shipment demo</a>
        <a className="rounded-full border border-black/15 bg-white px-5 py-3 text-sm" href="https://gits-shipment-readiness.pages.dev/pilot">Review diagnostic and pilot scope</a>
        <Link className="px-3 py-3 text-sm underline underline-offset-4" href="/contact?workflow=shipment-readiness">Describe your handoff</Link>
      </div>
    </div>
  </section>;
}

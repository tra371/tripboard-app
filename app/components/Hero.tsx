import Link from "next/link";

const Hero = () => {
  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-16 md:flex-row md:items-center">
      <div className="flex-1 space-y-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-500">
          Collaborative trip planning
        </p>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Plan smarter trips with your crew.
        </h1>
        <p className="max-w-xl text-base text-slate-500 md:text-lg">
          One workspace for itineraries, budgets, and shared costs. Start today
          with powerful trip expense tracking so everyone knows who owes what.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/expenses"
            className="rounded-full bg-sky-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-700"
          >
            Start a trip
          </Link>
          <button
            type="button"
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Watch how it works
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Trip expenses live today. Itineraries and packing lists coming soon.
        </p>
      </div>

      <div className="mt-8 flex-1 md:mt-0">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span>Bangkok weekend</span>
            <span>Total spent: ฿8,420</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">You paid</span>
              <span className="font-medium text-emerald-600">+฿1,800</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">You owe</span>
              <span className="font-medium text-rose-600">-฿650</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

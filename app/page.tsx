import Hero from "@/app/components/Hero";

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full min-h-screen bg-slate-950 text-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <header className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-8 w-8 rounded-full bg-sky-500" />
              <span className="text-sm font-semibold tracking-tight">
                Tripboard
              </span>
            </div>
            <nav className="flex items-center gap-4 text-sm text-slate-300">
              <a href="#features" className="hover:text-white">
                Features
              </a>
              <a href="#how-it-works" className="hover:text-white">
                How it works
              </a>
              <button className="rounded-full bg-slate-800 px-4 py-1.5 text-xs font-medium hover:bg-slate-700">
                Get started
              </button>
            </nav>
          </header>

          <Hero />

          {/* Placeholder sections for later */}
          <section
            id="features"
            className="mt-16 border-t border-slate-800 pt-10"
          >
            {/* feature cards go here */}
          </section>
        </div>
      </main>
    </div>
  );
}

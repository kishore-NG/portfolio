import Image from "next/image";
import GitHubContributions from "./components/GitHubContributions";
import Projects from "./components/Projects";

const GITHUB_USER = "kishore-NG";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 antialiased selection:bg-emerald-500/30">
      <main className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
        {/* Header */}
        <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Image
            src="/profile-placeholder.svg"
            alt="Profile avatar of Kishore"
            width={96}
            height={96}
            priority
            className="size-24 shrink-0 rounded-full border border-zinc-800 object-cover"
          />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
              Kishore
            </h1>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-zinc-400">
              Developer building reliable, well-crafted software for the web.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a
                href={`https://github.com/${GITHUB_USER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-zinc-800 px-3 py-1.5 text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                GitHub profile
              </a>
              <a
                href="#projects"
                className="rounded-md bg-zinc-100 px-3 py-1.5 font-medium text-zinc-900 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                View projects
              </a>
            </div>
          </div>
        </header>

        {/* GitHub activity */}
        <section className="mt-20" aria-labelledby="activity-heading">
          <h2 id="activity-heading" className="mb-6 text-lg font-medium text-zinc-50">
            GitHub activity
          </h2>
          <GitHubContributions username={GITHUB_USER} />
        </section>

        {/* Projects */}
        <section id="projects" className="mt-20 scroll-mt-12" aria-labelledby="projects-heading">
          <h2 id="projects-heading" className="mb-6 text-lg font-medium text-zinc-50">
            Recent projects
          </h2>
          <Projects username={GITHUB_USER} />
        </section>

        {/* Footer */}
        {/* <footer className="mt-24 border-t border-zinc-900 pt-6 text-sm text-zinc-500">
          Built with Next.js and Tailwind CSS.
        </footer> */}
      </main>
    </div>
  );
}
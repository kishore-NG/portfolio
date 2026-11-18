"use client";

import { useEffect, useState } from "react";

interface Repo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Go: "#00add8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
  Dart: "#00b4ab",
  Kotlin: "#a97bff",
};

function timeAgo(iso: string) {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (Math.abs(days) < 30) return rtf.format(days, "day");
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), "month");
  return rtf.format(Math.round(days / 365), "year");
}

export default function Projects({ username }: { username: string }) {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRepos() {
      try {
        const res = await fetch(
          `https://api.github.com/users/${username}/repos?sort=pushed&per_page=20`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Unable to load projects");
        const data: unknown = await res.json();
        if (!Array.isArray(data)) throw new Error("Invalid project response");
        setRepos((data as Repo[]).filter((r) => !r.fork).slice(0, 6));
        setHasError(false);
      } catch {
        if (!controller.signal.aborted) setHasError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchRepos();
    return () => controller.abort();
  }, [username, retryCount]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading projects">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40" />
        ))}
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="text-sm text-zinc-400" role="status">
        <p>Projects couldn&apos;t be loaded from GitHub.</p>
        <button
          type="button"
          className="mt-2 underline underline-offset-4 hover:text-white"
          onClick={() => {
            setLoading(true);
            setRetryCount((c) => c + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (repos.length === 0) {
    return <p className="text-sm text-zinc-400">No public projects yet.</p>;
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {repos.map((repo) => (
        <li key={repo.id}>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition-colors hover:border-zinc-600 hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <h3 className="font-medium text-zinc-50 group-hover:text-emerald-400">{repo.name}</h3>
            <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-400">
              {repo.description || "No description provided."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              {repo.language && (
                <span className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: LANGUAGE_COLORS[repo.language] ?? "#71717a" }}
                    aria-hidden="true"
                  />
                  {repo.language}
                </span>
              )}
              <span>{repo.stargazers_count} stars</span>
              <span>{repo.forks_count} forks</span>
              <span className="ml-auto">Updated {timeAgo(repo.pushed_at)}</span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
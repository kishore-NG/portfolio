"use client";

import { cloneElement, useEffect, useMemo, useState } from "react";
import { ActivityCalendar } from "react-activity-calendar";

interface Contribution {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

type Range = "last" | number;

// GitHub's dark-theme contribution palette: empty → most active
const GITHUB_GREEN = {
  dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const plural = (n: number) => `${n.toLocaleString()} contribution${n === 1 ? "" : "s"}`;

function getStats(data: Contribution[]) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const best = data.reduce<Contribution | null>(
    (top, d) => (!top || d.count > top.count ? d : top),
    null
  );

  let longest = 0;
  let run = 0;
  for (const d of data) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }

  // Current streak: walk back from the latest day (today may still be empty)
  let current = 0;
  for (let i = data.length - 1; i >= 0; i--) {
    if (data[i].count > 0) current++;
    else if (i === data.length - 1) continue;
    else break;
  }

  return { total, best, longest, current };
}

export default function GitHubContributions({ username }: { username: string }) {
  const [range, setRange] = useState<Range>("last");
  const [data, setData] = useState<Contribution[]>([]);
  const [selected, setSelected] = useState<Contribution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  const years = useMemo(() => {
    const latestDate = data.reduce(
      (latest, contribution) =>
        contribution.date > latest ? contribution.date : latest,
      ""
    );
    const latestYear = Number(latestDate.slice(0, 4));
    return latestYear ? [latestYear, latestYear - 1, latestYear - 2] : [];
  }, [data]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${range}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((json: { contributions?: Contribution[] }) => {
        if (!Array.isArray(json.contributions) || json.contributions.length === 0) {
          throw new Error("No data");
        }
        setData(json.contributions);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [username, range, retry]);

  const stats = useMemo(() => getStats(data), [data]);

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
      {/* Range selector */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-400" aria-live="polite">
          {loading || error ? "\u00A0" : `${plural(stats.total)} ${range === "last" ? "in the last year" : `in ${range}`}`}
        </p>
        <div role="group" aria-label="Select period" className="flex gap-1 rounded-lg border border-zinc-800 p-1 text-sm">
          {(["last", ...years] as Range[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                if (r === range) return;
                setLoading(true);
                setError(false);
                setSelected(null);
                setRange(r);
              }}
              aria-pressed={range === r}
              className={`rounded-md px-3 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                range === r ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {r === "last" ? "Last year" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar */}
      {loading ? (
        <div className="h-[140px] animate-pulse rounded-md bg-zinc-800/50" aria-label="Loading GitHub activity" role="status" />
      ) : error ? (
        <div role="status" className="py-8 text-center text-sm text-zinc-400">
          <p>GitHub activity couldn&apos;t be loaded.</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(false);
              setRetry((n) => n + 1);
            }}
            className="mt-2 underline underline-offset-4 hover:text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto pb-2">
            <ActivityCalendar
              data={data}
              theme={GITHUB_GREEN}
              colorScheme="dark"
              blockSize={13}
              blockMargin={4}
              blockRadius={2}
              fontSize={12}
              showTotalCount={false}
              labels={{ legend: { less: "Less", more: "More" } }}
              renderBlock={(block, activity) =>
                cloneElement(
                  block,
                  {
                    onClick: () => setSelected(activity as Contribution),
                    style: { ...(block.props.style ?? {}), cursor: "pointer" },
                  },
                  <title>{`${plural(activity.count)} on ${formatDate(activity.date)}`}</title>
                )
              }
            />
          </div>

          {/* Selected day */}
          <p className="mt-3 min-h-5 text-sm text-zinc-400" aria-live="polite">
            {selected ? (
              <>
                <span className="font-medium text-zinc-100">{plural(selected.count)}</span> on{" "}
                {formatDate(selected.date)}
              </>
            ) : (
              "Select a day to see its activity."
            )}
          </p>

          {/* Stats */}
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-6 sm:grid-cols-4">
            <Stat label="Total" value={stats.total.toLocaleString()} />
            <Stat label="Current streak" value={`${stats.current} day${stats.current === 1 ? "" : "s"}`} />
            <Stat label="Longest streak" value={`${stats.longest} day${stats.longest === 1 ? "" : "s"}`} />
            <Stat
              label="Busiest day"
              value={stats.best && stats.best.count > 0 ? plural(stats.best.count) : "—"}
              hint={stats.best && stats.best.count > 0 ? formatDate(stats.best.date) : undefined}
            />
          </dl>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-1 text-lg font-medium text-zinc-50">{value}</dd>
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
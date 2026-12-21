import type { CSSProperties, ReactNode } from "react";
import { Skeleton, skeletonWidth } from "../skeleton/skeleton";
import "./stats.css";

export type StatTone = "positive" | "negative";

export type Stat = {
  /** "Received", "Latency, p95". */
  label: ReactNode;
  /** Formatted value: "+337.90", "84 ms". */
  value: ReactNode;
  /** Colors the value: positive (green) or negative (red). */
  tone?: StatTone;
  /** A note under the value: "USD, last 14 days". */
  sub?: ReactNode;
  /** Change over the period. `tone` says whether the change is good, independent of its direction
      (latency going down is positive). */
  delta?: { value: ReactNode; direction?: "up" | "down"; tone?: StatTone };
};

export type StatsProps = {
  items: Stat[];
  /** Columns on wide screens; defaults to 4. Phones always show 2. */
  columns?: number;
  /** While the figures load: bars of varied widths in place of values, changes and notes; labels stay. */
  loading?: boolean;
  className?: string;
};

const ARROWS = { up: "M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18", down: "M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" } as const;

/** Key figures in a grid. A description list: each label is a <dt>, value and notes are <dd>. */
export function Stats({ items, columns, loading, className }: StatsProps) {
  const bar = (seed: number, min: number, max: number) => <Skeleton shape="text" width={skeletonWidth(seed, min, max)} />;
  return (
    <dl className={className ? `x-stats ${className}` : "x-stats"} aria-busy={loading || undefined} style={columns ? ({ "--x-stats-columns": columns } as CSSProperties) : undefined}>
      {items.map((item, i) => (
        <div className="x-stat" key={i}>
          <dt className="x-stat-label">{item.label}</dt>
          <dd className="x-stat-value" data-tone={item.tone}>{loading ? bar(i * 3, 35, 65) : item.value}</dd>
          {item.delta != null && (
            <dd className="x-stat-delta" data-tone={item.delta.tone}>
              {loading ? bar(i * 3 + 1, 20, 35) : <>
                {item.delta.direction && (
                  <svg width="0.8em" height="1em" viewBox="0 0 20 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "-0.15em", marginInlineEnd: "0.25em" }}
                    role="img" aria-label={item.delta.direction === "up" ? "Up" : "Down"}>
                    <path transform="translate(-2)" d={ARROWS[item.delta.direction]} />
                  </svg>
                )}
                {item.delta.value}
              </>}
            </dd>
          )}
          {item.sub != null && <dd className="x-stat-sub">{loading ? bar(i * 3 + 2, 45, 80) : item.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

"use client";

import { useMemo, useState } from "react";
import type { RevenuePoint } from "@/lib/mockData";
import { formatNTD } from "@/lib/orders";

const WIDTH = 760;
const HEIGHT = 240;
const PAD_TOP = 16;
const PAD_RIGHT = 12;
const PAD_BOTTOM = 28;
const PAD_LEFT = 52;

function niceMax(value: number) {
  // A quiet day (or a brand-new store) means every point is 0 — log10(0) is
  // -Infinity, which turns the whole chart into NaN coordinates downstream.
  // 100 as the floor also keeps the 0/25/50/75/100 tick labels distinct.
  if (!Number.isFinite(value) || value <= 0) return 100;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / (magnitude / 2)) * (magnitude / 2);
}

export default function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const innerWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const innerHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const maxValue = useMemo(
    () => niceMax(Math.max(...data.map((d) => d.value))),
    [data],
  );

  const points = useMemo(
    () =>
      data.map((d, i) => {
        const x = PAD_LEFT + (i / (data.length - 1)) * innerWidth;
        const y = PAD_TOP + innerHeight - (d.value / maxValue) * innerHeight;
        return { ...d, x, y };
      }),
    [data, innerWidth, innerHeight, maxValue],
  );

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${(PAD_TOP + innerHeight).toFixed(1)} L${points[0].x.toFixed(1)},${(PAD_TOP + innerHeight).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxValue * f));

  function handlePointerMove(e: React.PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let nearestDist = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - relativeX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    });
    setHoverIndex(nearest);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      setHoverIndex((i) => Math.min((i ?? -1) + 1, data.length - 1));
    } else if (e.key === "ArrowLeft") {
      setHoverIndex((i) => Math.max((i ?? data.length) - 1, 0));
    } else if (e.key === "Escape") {
      setHoverIndex(null);
    }
  }

  const active = hoverIndex !== null ? points[hoverIndex] : null;
  const tooltipLeft = active ? active.x > WIDTH - 140 : false;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        role="img"
        aria-label="Revenue trend over the last 14 days"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => setHoverIndex(null)}
      >
        {yTicks.map((tick, i) => {
          const y = PAD_TOP + innerHeight - (tick / maxValue) * innerHeight;
          return (
            <g key={i}>
              <line
                x1={PAD_LEFT}
                x2={WIDTH - PAD_RIGHT}
                y1={y}
                y2={y}
                className="stroke-charcoal/10 dark:stroke-ivory/10"
                strokeWidth={1}
              />
              <text
                x={PAD_LEFT - 10}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-charcoal/50 text-[10px] dark:fill-ivory/50"
              >
                {tick >= 1000 ? `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k` : tick}
              </text>
            </g>
          );
        })}

        <path
          d={areaPath}
          className="fill-[#225355]/10 dark:fill-[#4FB3AB]/10"
          stroke="none"
        />
        <path
          d={linePath}
          fill="none"
          className="stroke-[#225355] dark:stroke-[#4FB3AB]"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {active && (
          <line
            x1={active.x}
            x2={active.x}
            y1={PAD_TOP}
            y2={PAD_TOP + innerHeight}
            className="stroke-charcoal/20 dark:stroke-ivory/20"
            strokeWidth={1}
          />
        )}

        {points.map((p, i) => {
          const isLast = i === points.length - 1;
          const isActive = hoverIndex === i;
          if (!isLast && !isActive) return null;
          return (
            <circle
              key={p.date}
              cx={p.x}
              cy={p.y}
              r={4}
              className="fill-[#225355] stroke-background dark:fill-[#4FB3AB]"
              strokeWidth={2}
            />
          );
        })}

        {points.map((p, i) => (
          <text
            key={p.date}
            x={p.x}
            y={HEIGHT - 6}
            textAnchor="middle"
            className="fill-charcoal/50 text-[10px] dark:fill-ivory/50"
          >
            {i % 2 === 0 ? p.date : ""}
          </text>
        ))}

        <rect
          x={PAD_LEFT}
          y={PAD_TOP}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onPointerMove={handlePointerMove}
          className="cursor-crosshair"
        />
      </svg>

      {active && (
        <div
          className="font-grotesque pointer-events-none absolute top-2 w-32 rounded-xl border border-charcoal/10 bg-background p-2.5 shadow-lg dark:border-ivory/10"
          style={{
            left: tooltipLeft
              ? `${(active.x / WIDTH) * 100}%`
              : `${(active.x / WIDTH) * 100}%`,
            transform: tooltipLeft
              ? "translateX(calc(-100% - 8px))"
              : "translateX(8px)",
          }}
        >
          <p className="text-[10px] text-charcoal/50 dark:text-ivory/50">
            {active.date}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-charcoal dark:text-ivory">
            {formatNTD(active.value)}
          </p>
        </div>
      )}
    </div>
  );
}

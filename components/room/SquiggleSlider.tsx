"use client";

import { useEffect, useRef, useState } from "react";

const PATH =
  "M14 44C34 14 52 12 66 38C78 60 92 62 104 40C116 18 136 16 150 38C164 60 178 62 190 42C202 22 220 22 234 38C246 52 262 52 286 30";

interface SquiggleSliderProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export default function SquiggleSlider({
  value,
  onChange,
  label = "How are you feeling, from 0 to 100",
}: SquiggleSliderProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [point, setPoint] = useState({ x: 14, y: 44 });
  const [length, setLength] = useState(0);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    setLength(total);
    const at = path.getPointAtLength((value / 100) * total);
    setPoint({ x: at.x, y: at.y });
  }, [value]);

  return (
    <div className="w-full">
      <div className="squiggle">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-label={label}
          aria-valuetext={`${value} out of 100`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
          <path
            d={PATH}
            fill="none"
            stroke="var(--grey-2)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="1 7"
          />
          <path
            ref={pathRef}
            d={PATH}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={length || undefined}
            strokeDashoffset={length ? length * (1 - value / 100) : undefined}
          />
          <circle className="squiggle-knob" cx={point.x} cy={point.y} r={9} />
          <line
            x1={point.x}
            y1={point.y - 14}
            x2={point.x}
            y2={point.y - 4}
            stroke="var(--ink)"
            strokeWidth="2"
          />
        </svg>
      </div>
      <div className="squiggle-label">
        <span>scraped together</span>
        <span>almost light</span>
      </div>
    </div>
  );
}

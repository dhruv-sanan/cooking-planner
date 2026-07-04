"use client";

import { useEffect, useRef } from "react";
import type { GlassboxEvent } from "@/lib/types";

interface GlassboxTraceLogProps {
  logs: Extract<GlassboxEvent, { type: "log" }>[];
}

export default function GlassboxTraceLog({ logs }: GlassboxTraceLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  if (logs.length === 0) return null;

  return (
    <div className="glassbox-log" aria-live="polite">
      <p className="glassbox-title">{"// system trace"}</p>
      <ul className="space-y-1">
        {logs.map((entry, i) => (
          <li key={i} className="glassbox-line">
            <span className="glassbox-timestamp">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>{" "}
            <span>{entry.message}</span>
          </li>
        ))}
      </ul>
      <div ref={bottomRef} />
    </div>
  );
}

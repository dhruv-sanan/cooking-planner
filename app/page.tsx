"use client";

import { useState } from "react";
import ScheduleInputForm from "./components/ScheduleInputForm";
import GlassboxTraceLog from "./components/GlassboxTraceLog";
import MealPlanBoard from "./components/MealPlanBoard";
import GroceryBudgetPanel from "./components/GroceryBudgetPanel";
import type { CookPlanResponse, GlassboxEvent } from "@/lib/types";

type LifecycleState = "idle" | "streaming" | "done" | "error";

export default function Home() {
  const [state, setState] = useState<LifecycleState>("idle");
  const [logs, setLogs] = useState<Extract<GlassboxEvent, { type: "log" }>[]>([]);
  const [result, setResult] = useState<CookPlanResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(scheduleDescription: string, budgetInr: number) {
    setState("streaming");
    setLogs([]);
    setResult(null);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/cook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleDescription, budgetInr }),
      });

      if (!response.body) {
        throw new Error("No response stream received from the server.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as GlassboxEvent;

          if (event.type === "log") {
            setLogs((prev) => [...prev, event]);
          } else if (event.type === "result") {
            setResult(event.data);
            setState("done");
          } else if (event.type === "error") {
            setErrorMessage(event.message);
            setState("error");
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setErrorMessage(message);
      setState("error");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[var(--color-primary-dark)]">
          Cooking Planner
        </h1>
        <p className="mt-1 text-sm text-[#5c4a37]">
          Tell it about your day and your grocery budget — get a schedule-aware
          plan, grocery list, and a real budget check.
        </p>
      </header>

      <ScheduleInputForm onSubmit={handleSubmit} disabled={state === "streaming"} />

      <GlassboxTraceLog logs={logs} />

      {state === "error" && errorMessage && (
        <div className="error-banner" role="alert">
          {errorMessage}
        </div>
      )}

      {state === "done" && result && (
        <>
          <MealPlanBoard meals={result.meals} />
          <GroceryBudgetPanel
            groceryList={result.groceryList}
            substitutions={result.substitutions}
            budget={result.budget}
          />
        </>
      )}
    </main>
  );
}

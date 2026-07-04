"use client";

import { useState } from "react";

interface ScheduleInputFormProps {
  onSubmit: (scheduleDescription: string, budgetInr: number) => void;
  disabled: boolean;
}

export default function ScheduleInputForm({
  onSubmit,
  disabled,
}: ScheduleInputFormProps) {
  const [scheduleDescription, setScheduleDescription] = useState("");
  const [budgetInr, setBudgetInr] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedSchedule = scheduleDescription.trim();
    const parsedBudget = Number(budgetInr);

    if (trimmedSchedule.length === 0) {
      setValidationError("Tell me about your day first.");
      return;
    }
    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setValidationError("Budget must be a number greater than 0.");
      return;
    }

    setValidationError(null);
    onSubmit(trimmedSchedule, parsedBudget);
  }

  return (
    <form onSubmit={handleSubmit} className="counter-card space-y-4">
      <div>
        <label htmlFor="scheduleDescription" className="counter-label">
          What does your day look like?
        </label>
        <textarea
          id="scheduleDescription"
          name="scheduleDescription"
          rows={4}
          value={scheduleDescription}
          onChange={(e) => setScheduleDescription(e.target.value)}
          disabled={disabled}
          placeholder="e.g. back-to-back meetings till 5pm, need something quick..."
          className="counter-input resize-none"
        />
      </div>
      <div>
        <label htmlFor="budgetInr" className="counter-label">
          Grocery budget (INR)
        </label>
        <input
          id="budgetInr"
          name="budgetInr"
          type="number"
          min={1}
          value={budgetInr}
          onChange={(e) => setBudgetInr(e.target.value)}
          disabled={disabled}
          placeholder="500"
          className="counter-input"
        />
      </div>
      {validationError && (
        <p role="alert" className="text-sm font-medium text-[var(--color-error)]">
          {validationError}
        </p>
      )}
      <button type="submit" disabled={disabled} className="counter-button-primary">
        {disabled ? "Cooking up a plan..." : "Plan my day"}
      </button>
    </form>
  );
}

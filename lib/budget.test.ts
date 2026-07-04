import { describe, it, expect } from "vitest";
import { computeBudgetFeasibility } from "./budget";
import type { GroceryItem } from "./types";

const groceryList: GroceryItem[] = [
  { itemName: "Rice", quantity: "1kg", estimatedCostInr: 80, category: "grain" },
  { itemName: "Paneer", quantity: "200g", estimatedCostInr: 90, category: "dairy" },
  { itemName: "Onions", quantity: "500g", estimatedCostInr: 25, category: "produce" },
];

describe("computeBudgetFeasibility", () => {
  it("sums estimatedCostInr exactly", () => {
    const result = computeBudgetFeasibility(groceryList, 500);
    expect(result.totalEstimatedCostInr).toBe(195);
  });

  it("marks feasible when within budget", () => {
    const result = computeBudgetFeasibility(groceryList, 500);
    expect(result.differenceInr).toBe(305);
    expect(result.isFeasible).toBe(true);
  });

  it("marks infeasible when over budget", () => {
    const result = computeBudgetFeasibility(groceryList, 100);
    expect(result.differenceInr).toBe(-95);
    expect(result.isFeasible).toBe(false);
    expect(result.feasibilityNotes).toContain("exceeds");
  });

  it("treats an exact match as feasible", () => {
    const result = computeBudgetFeasibility(groceryList, 195);
    expect(result.differenceInr).toBe(0);
    expect(result.isFeasible).toBe(true);
  });

  it("handles an empty grocery list", () => {
    const result = computeBudgetFeasibility([], 500);
    expect(result.totalEstimatedCostInr).toBe(0);
    expect(result.isFeasible).toBe(true);
  });
});

import type { BudgetFeasibility, GroceryItem } from "./types";

/**
 * Sums estimatedCostInr in a single pass (no intermediate rounding) so the
 * total never drifts from the exact sum of the inputs.
 */
export function computeBudgetFeasibility(
  groceryList: GroceryItem[],
  budgetInr: number
): BudgetFeasibility {
  const totalEstimatedCostInr = groceryList.reduce(
    (sum, item) => sum + item.estimatedCostInr,
    0
  );
  const differenceInr = budgetInr - totalEstimatedCostInr;
  const isFeasible = differenceInr >= 0;
  const feasibilityNotes = isFeasible
    ? `Estimated grocery cost of ₹${totalEstimatedCostInr} is within your ₹${budgetInr} budget, leaving ₹${differenceInr} to spare.`
    : `Estimated grocery cost of ₹${totalEstimatedCostInr} exceeds your ₹${budgetInr} budget by ₹${Math.abs(differenceInr)}.`;

  return {
    totalEstimatedCostInr,
    userBudgetInr: budgetInr,
    differenceInr,
    isFeasible,
    feasibilityNotes,
  };
}

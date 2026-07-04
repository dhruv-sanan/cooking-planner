/** Client -> Server request body for POST /api/cook */
export interface CookRequest {
  scheduleDescription: string;
  budgetInr: number;
}

export type MealType = "breakfast" | "lunch" | "dinner";

export interface MealSlot {
  mealType: MealType;
  dishName: string;
  description: string;
  prepTimeMinutes: number;
  /** why this dish fits the day's schedule constraints, e.g. "back-to-back meetings" */
  scheduleRationale: string;
}

export type GroceryCategory =
  | "produce"
  | "dairy"
  | "grain"
  | "protein"
  | "spice"
  | "other";

export interface GroceryItem {
  itemName: string;
  quantity: string;
  estimatedCostInr: number;
  category: GroceryCategory;
}

export type SubstitutionReason = "cost" | "allergen" | "availability";

export interface IngredientSubstitution {
  originalItem: string;
  substituteItem: string;
  reason: SubstitutionReason;
  estimatedSavingsInr: number;
}

/**
 * Exact shape requested FROM Gemini via responseSchema.
 * Deliberately excludes budget math — the model proposes items and per-item
 * cost estimates only; totals and the feasibility verdict are computed in
 * TypeScript (see BudgetFeasibility), never trusted from model output.
 */
export interface GeminiMealPlanPayload {
  meals: MealSlot[];
  groceryList: GroceryItem[];
  substitutions: IngredientSubstitution[];
}

/** Computed deterministically by lib/budget.ts — real arithmetic, not model output */
export interface BudgetFeasibility {
  totalEstimatedCostInr: number;
  userBudgetInr: number;
  differenceInr: number; // userBudgetInr - totalEstimatedCostInr; negative = over budget
  isFeasible: boolean;
  feasibilityNotes: string;
}

/** Final Server -> Client payload delivered as the terminal stream event */
export interface CookPlanResponse {
  meals: MealSlot[];
  groceryList: GroceryItem[];
  substitutions: IngredientSubstitution[];
  budget: BudgetFeasibility;
  generatedAt: string; // ISO 8601 timestamp
}

/** One line of the NDJSON stream from /api/cook — powers the Glassbox log */
export type GlassboxEvent =
  | { type: "log"; stage: string; message: string; timestamp: string }
  | { type: "result"; data: CookPlanResponse }
  | { type: "error"; message: string };

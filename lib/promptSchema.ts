import type { CookRequest } from "./types";

export const MEAL_PLAN_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    meals: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          mealType: { type: "string", enum: ["breakfast", "lunch", "dinner"] },
          dishName: { type: "string" },
          description: { type: "string" },
          prepTimeMinutes: { type: "number" },
          scheduleRationale: { type: "string" },
        },
        required: [
          "mealType",
          "dishName",
          "description",
          "prepTimeMinutes",
          "scheduleRationale",
        ],
      },
    },
    groceryList: {
      type: "array",
      items: {
        type: "object",
        properties: {
          itemName: { type: "string" },
          quantity: { type: "string" },
          estimatedCostInr: { type: "number" },
          category: {
            type: "string",
            enum: ["produce", "dairy", "grain", "protein", "spice", "other"],
          },
        },
        required: ["itemName", "quantity", "estimatedCostInr", "category"],
      },
    },
    substitutions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          originalItem: { type: "string" },
          substituteItem: { type: "string" },
          reason: { type: "string", enum: ["cost", "allergen", "availability"] },
          estimatedSavingsInr: { type: "number" },
        },
        required: ["originalItem", "substituteItem", "reason", "estimatedSavingsInr"],
      },
    },
  },
  required: ["meals", "groceryList", "substitutions"],
} as const;

/** Builds the Gemini prompt text + responseSchema for a given user request. */
export function buildMealPlanRequest(input: CookRequest): {
  prompt: string;
  responseSchema: typeof MEAL_PLAN_RESPONSE_SCHEMA;
} {
  const prompt = `You are a practical home-cooking planner for someone in India.
The user describes their day and a grocery budget in INR. Produce exactly:
1. Exactly 3 meals — one breakfast, one lunch, one dinner — each tailored to the
   schedule constraints described below (prep time, complexity, timing).
2. A grocery list covering everything needed for all 3 meals, with a realistic
   estimated per-item cost in INR and a category.
3. A few ingredient substitutions (cost, allergen, or availability driven) that
   could help the user save money or adapt the plan.

User's day: "${input.scheduleDescription}"
User's grocery budget: ₹${input.budgetInr}

Respond strictly in the requested JSON schema. Do not include any commentary
outside the JSON structure.`;

  return { prompt, responseSchema: MEAL_PLAN_RESPONSE_SCHEMA };
}

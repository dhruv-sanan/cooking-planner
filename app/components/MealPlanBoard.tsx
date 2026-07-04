import type { MealSlot } from "@/lib/types";

interface MealPlanBoardProps {
  meals: MealSlot[];
}

const MEAL_LABELS: Record<MealSlot["mealType"], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

export default function MealPlanBoard({ meals }: MealPlanBoardProps) {
  return (
    <section className="counter-card">
      <h2 className="section-title">Today&apos;s plan</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {meals.map((meal) => (
          <article key={meal.mealType} className="meal-card">
            <p className="meal-type">{MEAL_LABELS[meal.mealType]}</p>
            <h3 className="meal-dish">{meal.dishName}</h3>
            <p className="meal-description">{meal.description}</p>
            <p className="meal-meta">⏱ {meal.prepTimeMinutes} min</p>
            <p className="meal-rationale">{meal.scheduleRationale}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

import type {
  BudgetFeasibility,
  GroceryItem,
  IngredientSubstitution,
} from "@/lib/types";

interface GroceryBudgetPanelProps {
  groceryList: GroceryItem[];
  substitutions: IngredientSubstitution[];
  budget: BudgetFeasibility;
}

export default function GroceryBudgetPanel({
  groceryList,
  substitutions,
  budget,
}: GroceryBudgetPanelProps) {
  return (
    <section className="counter-card space-y-6">
      <div>
        <h2 className="section-title">Grocery list</h2>
        <ul className="divide-y divide-[var(--color-border)]">
          {groceryList.map((item, i) => (
            <li key={i} className="grocery-row">
              <span>
                {item.itemName}{" "}
                <span className="grocery-quantity">({item.quantity})</span>
              </span>
              <span className="grocery-cost">₹{item.estimatedCostInr}</span>
            </li>
          ))}
        </ul>
      </div>

      {substitutions.length > 0 && (
        <div>
          <h2 className="section-title">Substitutions</h2>
          <ul className="space-y-2">
            {substitutions.map((sub, i) => (
              <li key={i} className="substitution-row">
                <strong>{sub.originalItem}</strong> → {sub.substituteItem}{" "}
                <span className="substitution-reason">({sub.reason})</span> — saves ₹
                {sub.estimatedSavingsInr}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div
        className={
          budget.isFeasible ? "budget-verdict budget-ok" : "budget-verdict budget-over"
        }
      >
        <p className="budget-headline">
          {budget.isFeasible ? "✓ Within budget" : "⚠ Over budget"}
        </p>
        <p className="budget-numbers">
          Total: ₹{budget.totalEstimatedCostInr} / Budget: ₹{budget.userBudgetInr}
        </p>
        <p className="budget-notes">{budget.feasibilityNotes}</p>
      </div>
    </section>
  );
}

export const runtime = "nodejs";

import { genAI } from "@/lib/geminiClient";
import { buildMealPlanRequest } from "@/lib/promptSchema";
import { computeBudgetFeasibility } from "@/lib/budget";
import type {
  CookRequest,
  CookPlanResponse,
  GeminiMealPlanPayload,
  GlassboxEvent,
} from "@/lib/types";

const GEMINI_MODEL = "gemini-2.5-flash";

function isValidCookRequest(body: unknown): body is CookRequest {
  if (typeof body !== "object" || body === null) return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.scheduleDescription === "string" &&
    b.scheduleDescription.trim().length > 0 &&
    typeof b.budgetInr === "number" &&
    Number.isFinite(b.budgetInr) &&
    b.budgetInr > 0
  );
}

function encodeEvent(event: GlassboxEvent): string {
  return JSON.stringify(event) + "\n";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  if (!isValidCookRequest(body)) {
    const errorEvent: GlassboxEvent = {
      type: "error",
      message:
        "Please provide a non-empty schedule description and a budget greater than 0.",
    };
    return new Response(encodeEvent(errorEvent), {
      status: 200,
      headers: { "Content-Type": "application/x-ndjson" },
    });
  }

  const cookRequest = body;

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const log = (stage: string, message: string) => {
        const event: GlassboxEvent = {
          type: "log",
          stage,
          message,
          timestamp: new Date().toISOString(),
        };
        controller.enqueue(encoder.encode(encodeEvent(event)));
      };

      try {
        log("analyze", "Analyzing daily schedule...");
        const { prompt, responseSchema } = buildMealPlanRequest(cookRequest);

        log("call-gemini", "Calling Gemini for meal plan and grocery generation...");
        const response = await genAI.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        log("validate", "Validating structured output...");
        const rawText = response.text;
        if (!rawText) {
          throw new Error("Gemini returned an empty response.");
        }
        const payload = JSON.parse(rawText) as GeminiMealPlanPayload;

        log("compute-cost", "Computing ingredient costs...");
        const budget = computeBudgetFeasibility(
          payload.groceryList,
          cookRequest.budgetInr
        );

        log("verify-budget", "Verifying budget criteria...");

        const result: CookPlanResponse = {
          meals: payload.meals,
          groceryList: payload.groceryList,
          substitutions: payload.substitutions,
          budget,
          generatedAt: new Date().toISOString(),
        };

        const resultEvent: GlassboxEvent = { type: "result", data: result };
        controller.enqueue(encoder.encode(encodeEvent(resultEvent)));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unknown error calling Gemini.";
        const errorEvent: GlassboxEvent = { type: "error", message };
        controller.enqueue(encoder.encode(encodeEvent(errorEvent)));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: { "Content-Type": "application/x-ndjson" },
  });
}

import { json } from "@sveltejs/kit";
import type { RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request, platform }) => {
  try {
    if (request.method !== "POST") {
      console.error("Method not allowed", { method: request.method });
      return json({ error: "Method not allowed" }, { status: 405 });
    }
    if (!platform?.env.KV) {
      console.error("KV not available");
      return json({ error: "KV not available" }, { status: 500 });
    }
    const KV = platform?.env.KV;
    const { userId, predefinedLimit } = (await request.json()) as {
      userId: string;
      predefinedLimit: PredefinedLimit;
    };
    if (!userId) {
      console.error("Invalid request", { userId, predefinedLimit });
      return json({ error: "Invalid request" }, { status: 400 });
    }

    if (predefinedLimit === null) {
      await KV.delete(userId);
    } else {
      await KV.put(userId, predefinedLimit.toString(), { expirationTtl: 3600 });
    }
    return json({ success: true });
  } catch (error) {
    console.error(error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
};

export const GET: RequestHandler = async ({ request, platform }) => {
  try {
    if (request.method !== "GET") {
      console.error("Method not allowed", { method: request.method });
      return json({ error: "Method not allowed" }, { status: 405 });
    }
    if (!platform?.env.KV) {
      console.error("KV not available");
      return json({ error: "KV not available" }, { status: 500 });
    }
    const KV = platform?.env.KV;
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");
    if (!userId) {
      console.error("Invalid request", { userId });
      return json({ error: "Invalid request" }, { status: 400 });
    }
    const value = await KV.get(userId);
    return json({ value });
  } catch (error) {
    console.error(error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
};

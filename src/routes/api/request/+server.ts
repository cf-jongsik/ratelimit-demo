import { json } from "@sveltejs/kit";
import type { RequestHandler } from "@sveltejs/kit";
import { SignJWT } from "jose";

export const POST: RequestHandler = async ({ request, platform }) => {
  try {
    if (request.method !== "POST") {
      console.error("Method not allowed", { method: request.method });
      return json({ error: "Method not allowed" }, { status: 405 });
    }
    if (!platform?.env.RATELIMITER) {
      console.error("Rate limiter not available");
      return json({ error: "Rate limiter not available" }, { status: 500 });
    }
    const DO = platform?.env.RATELIMITER;
    const { userPlan, userId } = (await request.json()) as {
      userPlan: string;
      userId: string;
    };
    if (!userPlan || !userId) {
      console.error("Invalid request", { userPlan, userId });
      return json({ error: "Invalid request" }, { status: 400 });
    }
    const { SECRET_KEY } = platform?.env;
    if (!SECRET_KEY) {
      console.error("JWT secret not available");
      return json({ error: "JWT secret not available" }, { status: 500 });
    }
    const jwt = await new SignJWT({ plan: userPlan, id: userId })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("2h")
      .sign(new TextEncoder().encode(SECRET_KEY));
    return DO.verify(jwt);
  } catch (error) {
    console.error(error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
};

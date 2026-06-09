import { NextResponse } from "next/server";
import { z } from "zod";

const AUTH_COOKIE_NAME = "hr-services-session";

const sessionSchema = z.object({
  userId: z.number(),
  remember: z.boolean(),
});

export async function POST(request: Request) {
  const result = sessionSchema.safeParse(await request.json());

  if (!result.success) {
    return NextResponse.json(
      { message: "Invalid session payload." },
      { status: 400 }
    );
  }

  const response = NextResponse.json({ ok: true });

  response.cookies.set(AUTH_COOKIE_NAME, String(result.data.userId), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: result.data.remember ? 60 * 60 * 24 * 7 : undefined,
  });

  return response;
}

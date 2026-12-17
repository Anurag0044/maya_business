"use server";

import { cookies } from "next/headers";

export async function createSession(token: string, maxAgeSeconds?: number) {
  const cookieStore = await cookies();
  cookieStore.set("maya_access_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(typeof maxAgeSeconds === "number" ? { maxAge: maxAgeSeconds } : {}),
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete("maya_access_token");
}

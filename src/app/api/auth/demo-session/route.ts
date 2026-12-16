import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string; email?: string };
  if (!body.email) return NextResponse.json({ error: "email required" }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("cb_demo_session", encodeURIComponent(JSON.stringify(body)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("cb_demo_session");
  return res;
}

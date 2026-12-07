import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createSession, sessionCookie, verifyPassword, type UserRow } from "@/lib/auth";
import { seedForUser, ensureDemoUser } from "@/lib/seed";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  // Provision the demo workspace on first use so the credentials on /signin
  // always work in a fresh environment.
  ensureDemoUser();

  const row = db()
    .prepare("SELECT id, name, email, password_hash, role, affiliation, orcid FROM users WHERE email = ?")
    .get(email) as (UserRow & { password_hash: string }) | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: "Those credentials do not match an account." }, { status: 401 });
  }

  const { token } = createSession(row.id);
  const store = await cookies();
  store.set(sessionCookie.name, token, sessionCookie.options);

  const { password_hash: _p, ...user } = row;
  // Demo accounts get their workspace seeded on first sign-in.
  seedForUser(user.id);
  return NextResponse.json({ user });
}

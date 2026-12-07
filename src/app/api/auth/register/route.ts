import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db, logActivity } from "@/lib/db";
import { createSession, hashPassword, sessionCookie } from "@/lib/auth";
import { seedForUser } from "@/lib/seed";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const affiliation = String(body?.affiliation ?? "").trim();
  const role = ["researcher", "supervisor", "admin"].includes(body?.role) ? body.role : "researcher";

  if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8)
    return NextResponse.json({ error: "Use at least 8 characters for your password." }, { status: 400 });

  const exists = db().prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (exists) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });

  const info = db()
    .prepare("INSERT INTO users (name, email, password_hash, role, affiliation) VALUES (?, ?, ?, ?, ?)")
    .run(name, email, hashPassword(password), role, affiliation);

  const id = Number(info.lastInsertRowid);
  logActivity(id, "account", "Account created");
  seedForUser(id, { light: true });

  const { token } = createSession(id);
  const store = await cookies();
  store.set(sessionCookie.name, token, sessionCookie.options);

  return NextResponse.json({ user: { id, name, email, role, affiliation, orcid: "" } });
}

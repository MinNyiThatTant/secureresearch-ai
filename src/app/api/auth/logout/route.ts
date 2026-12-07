import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export async function POST() {
  const store = await cookies();
  const token = store.get("srai_session")?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  store.delete("srai_session");
  return NextResponse.json({ ok: true });
}

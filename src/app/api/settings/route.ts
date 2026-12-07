import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const f of ["name", "affiliation", "orcid"]) {
      if (b?.[f] !== undefined) {
        sets.push(`${f} = ?`);
        vals.push(String(b[f]));
      }
    }
    if (!sets.length) return bad("Nothing to update.");
    db().prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...vals, user.id);
    const row = db().prepare("SELECT id, name, email, role, affiliation, orcid FROM users WHERE id = ?").get(user.id);
    return ok({ user: row });
  } catch (e) {
    return handle(e);
  }
}

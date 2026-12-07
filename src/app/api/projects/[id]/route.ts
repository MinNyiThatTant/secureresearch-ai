import { db, logActivity } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok, parseJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const row = db().prepare("SELECT * FROM projects WHERE id = ? AND user_id = ?").get(Number(id), user.id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return bad("Project not found.", 404);
    return ok({
      project: {
        ...row,
        objectives: parseJson<string[]>(row.objectives as string, []),
        questions: parseJson<string[]>(row.questions as string, []),
        literature: parseJson<string[]>(row.literature as string, []),
      },
    });
  } catch (e) {
    return handle(e);
  }
}

const FIELDS = [
  "title",
  "domain",
  "area",
  "problem_statement",
  "gap",
  "contribution",
  "methodology",
  "progress",
  "stage",
  "status",
  "target_venue",
  "deadline",
] as const;

export async function PATCH(req: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pid = Number(id);
    const owned = db().prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(pid, user.id);
    if (!owned) return bad("Project not found.", 404);

    const b = await req.json().catch(() => null);
    if (!b) return bad("Invalid payload.");

    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const f of FIELDS) {
      if (b[f] !== undefined) {
        sets.push(`${f} = ?`);
        vals.push(b[f] === null ? null : String(b[f]));
      }
    }
    for (const f of ["objectives", "questions", "literature"] as const) {
      if (b[f] !== undefined) {
        sets.push(`${f} = ?`);
        vals.push(JSON.stringify(b[f]));
      }
    }
    if (!sets.length) return bad("Nothing to update.");
    sets.push("updated_at = datetime('now')");
    db()
      .prepare(`UPDATE projects SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`)
      .run(...vals, pid, user.id);

    if (b.stage) logActivity(user.id, "stage", `Moved project to ${b.stage}`, { projectId: pid });
    const row = db().prepare("SELECT * FROM projects WHERE id = ?").get(pid) as Record<string, unknown>;
    return ok({
      project: {
        ...row,
        objectives: parseJson<string[]>(row.objectives as string, []),
        questions: parseJson<string[]>(row.questions as string, []),
        literature: parseJson<string[]>(row.literature as string, []),
      },
    });
  } catch (e) {
    return handle(e);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pid = Number(id);
    const row = db().prepare("SELECT title FROM projects WHERE id = ? AND user_id = ?").get(pid, user.id) as
      | { title: string }
      | undefined;
    if (!row) return bad("Project not found.", 404);
    db().prepare("DELETE FROM projects WHERE id = ? AND user_id = ?").run(pid, user.id);
    logActivity(user.id, "project", `Deleted project “${row.title.slice(0, 48)}”`);
    return ok({ ok: true });
  } catch (e) {
    return handle(e);
  }
}

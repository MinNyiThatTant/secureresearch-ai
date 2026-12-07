import { db, logActivity } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok, parseJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ projectId: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { projectId } = await params;
    const row = db()
      .prepare("SELECT sections FROM drafts WHERE user_id = ? AND project_id = ?")
      .get(user.id, Number(projectId)) as { sections: string } | undefined;
    return ok({ sections: parseJson<Record<string, string>>(row?.sections, {}) });
  } catch (e) {
    return handle(e);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { projectId } = await params;
    const pid = Number(projectId);
    const owned = db().prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(pid, user.id);
    if (!owned) return bad("Project not found.", 404);
    const b = await req.json().catch(() => null);
    if (!b?.sections || typeof b.sections !== "object") return bad("Sections payload is required.");
    db()
      .prepare(
        `INSERT INTO drafts (user_id, project_id, sections, updated_at) VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(project_id) DO UPDATE SET sections = excluded.sections, updated_at = datetime('now')`,
      )
      .run(user.id, pid, JSON.stringify(b.sections));
    if (!b.silent) logActivity(user.id, "writing", "Saved paper draft", { projectId: pid });
    return ok({ ok: true, savedAt: new Date().toISOString() });
  } catch (e) {
    return handle(e);
  }
}

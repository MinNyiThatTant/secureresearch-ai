import { db, logActivity } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok, parseJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const rows = projectId
      ? db().prepare("SELECT * FROM experiments WHERE user_id = ? AND project_id = ? ORDER BY created_at ASC").all(user.id, Number(projectId))
      : db().prepare("SELECT * FROM experiments WHERE user_id = ? ORDER BY created_at ASC").all(user.id);
    return ok({
      experiments: (rows as Record<string, unknown>[]).map((r) => ({ ...r, metrics: parseJson<Record<string, number>>(r.metrics as string, {}) })),
    });
  } catch (e) {
    return handle(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const name = String(b?.name ?? "").trim();
    const variant = String(b?.variant ?? "").trim();
    if (!name || !variant) return bad("Give the run a name and a variant label.");
    const metrics = b?.metrics && typeof b.metrics === "object" ? b.metrics : {};
    const cleanMetrics: Record<string, number> = {};
    for (const [k, v] of Object.entries(metrics)) {
      const n = Number(v);
      if (isFinite(n)) cleanMetrics[k] = n;
    }
    if (!Object.keys(cleanMetrics).length) return bad("Enter at least one numeric metric.");
    const projectId = Number(b?.project_id);
    if (!projectId) return bad("Choose a project for this run.");
    const owned = db().prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(projectId, user.id);
    if (!owned) return bad("Project not found.", 404);

    const info = db()
      .prepare(
        "INSERT INTO experiments (user_id, project_id, name, variant, dataset, environment, metrics, data_kind, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        user.id,
        projectId,
        name,
        variant,
        String(b?.dataset ?? ""),
        String(b?.environment ?? ""),
        JSON.stringify(cleanMetrics),
        ["measured", "simulated", "estimated", "reported-baseline"].includes(b?.data_kind) ? b.data_kind : "measured",
        String(b?.notes ?? ""),
      );
    db().prepare("UPDATE projects SET updated_at = datetime('now') WHERE id = ?").run(projectId);
    logActivity(user.id, "experiment", `Recorded run “${name}” (${variant})`, { projectId });
    const row = db().prepare("SELECT * FROM experiments WHERE id = ?").get(Number(info.lastInsertRowid)) as Record<string, unknown>;
    return ok({ experiment: { ...row, metrics: parseJson(row.metrics as string, {}) } }, { status: 201 });
  } catch (e) {
    return handle(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return bad("Run id is required.");
    db().prepare("DELETE FROM experiments WHERE id = ? AND user_id = ?").run(id, user.id);
    return ok({ ok: true });
  } catch (e) {
    return handle(e);
  }
}

import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = db().prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY done ASC, due ASC").all(user.id);
    return ok({ tasks: rows });
  } catch (e) {
    return handle(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const title = String(b?.title ?? "").trim();
    if (!title) return bad("A task needs a title.");
    const info = db()
      .prepare("INSERT INTO tasks (user_id, project_id, title, due, priority, phase) VALUES (?, ?, ?, ?, ?, ?)")
      .run(user.id, b?.project_id ? Number(b.project_id) : null, title, b?.due || null, b?.priority ?? "medium", b?.phase ?? "");
    const row = db().prepare("SELECT * FROM tasks WHERE id = ?").get(Number(info.lastInsertRowid));
    return ok({ task: row }, { status: 201 });
  } catch (e) {
    return handle(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const id = Number(b?.id);
    if (!id) return bad("Task id is required.");
    const owned = db().prepare("SELECT id FROM tasks WHERE id = ? AND user_id = ?").get(id, user.id);
    if (!owned) return bad("Task not found.", 404);
    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const f of ["title", "due", "priority", "phase"]) {
      if (b[f] !== undefined) {
        sets.push(`${f} = ?`);
        vals.push(b[f]);
      }
    }
    if (b.done !== undefined) {
      sets.push("done = ?");
      vals.push(b.done ? 1 : 0);
    }
    if (!sets.length) return bad("Nothing to update.");
    db().prepare(`UPDATE tasks SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`).run(...vals, id, user.id);
    const row = db().prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    return ok({ task: row });
  } catch (e) {
    return handle(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return bad("Task id is required.");
    db().prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?").run(id, user.id);
    return ok({ ok: true });
  } catch (e) {
    return handle(e);
  }
}

import { db, logActivity } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok, parseJson } from "@/lib/api";
import { STAGE_ORDER } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = db()
      .prepare("SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC")
      .all(user.id) as Record<string, unknown>[];
    const shaped = rows.map((r) => ({
      ...r,
      objectives: parseJson<string[]>(r.objectives as string, []),
      questions: parseJson<string[]>(r.questions as string, []),
      literature: parseJson<string[]>(r.literature as string, []),
    }));
    return ok({ projects: shaped });
  } catch (e) {
    return handle(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const title = String(b?.title ?? "").trim();
    if (title.length < 6) return bad("Give the project a descriptive title (at least 6 characters).");
    const domain = String(b?.domain ?? "Network Security");
    const area = String(b?.area ?? "");
    const info = db()
      .prepare(
        `INSERT INTO projects (user_id, title, domain, area, problem_statement, objectives, questions, gap, contribution, methodology, stage, progress, target_venue, deadline)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        user.id,
        title,
        domain,
        area,
        String(b?.problem_statement ?? ""),
        JSON.stringify(b?.objectives ?? []),
        JSON.stringify(b?.questions ?? []),
        String(b?.gap ?? ""),
        String(b?.contribution ?? ""),
        String(b?.methodology ?? ""),
        STAGE_ORDER.includes(b?.stage) ? b.stage : "idea",
        Number(b?.progress ?? 0),
        String(b?.target_venue ?? ""),
        b?.deadline ? String(b.deadline) : null,
      );
    const id = Number(info.lastInsertRowid);
    logActivity(user.id, "project", `Created project “${title.slice(0, 48)}”`, { projectId: id });
    const project = db().prepare("SELECT * FROM projects WHERE id = ?").get(id);
    return ok({ project }, { status: 201 });
  } catch (e) {
    return handle(e);
  }
}

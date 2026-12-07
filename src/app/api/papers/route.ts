import { db, logActivity } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bad, handle, ok, parseJson } from "@/lib/api";

export const dynamic = "force-dynamic";

/** `tags` is stored as a JSON string; always hand it back as an array. */
function serialise(row: unknown) {
  if (!row || typeof row !== "object") return row;
  const r = row as Record<string, unknown>;
  return { ...r, tags: parseJson<string[]>(r.tags as string, []) };
}

export async function GET() {
  try {
    const user = await requireUser();
    const rows = db().prepare("SELECT * FROM papers WHERE user_id = ? ORDER BY created_at DESC").all(user.id);
    return ok({ papers: rows.map(serialise) });
  } catch (e) {
    return handle(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const title = String(b?.title ?? "").trim();
    if (!title) return bad("A reference needs a title.");
    const doi = String(b?.doi ?? "").trim();
    if (doi) {
      const dup = db().prepare("SELECT id FROM papers WHERE user_id = ? AND doi = ?").get(user.id, doi);
      if (dup) return bad("That DOI is already in your library.", 409);
    }
    const info = db()
      .prepare(
        `INSERT INTO papers (user_id, project_id, corpus_id, title, authors, year, venue, doi, url, abstract, tags, notes, status, verified, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        user.id,
        b?.project_id ? Number(b.project_id) : null,
        String(b?.corpus_id ?? ""),
        title,
        String(b?.authors ?? ""),
        b?.year ? Number(b.year) : null,
        String(b?.venue ?? ""),
        doi,
        String(b?.url ?? (doi ? `https://doi.org/${doi}` : "")),
        String(b?.abstract ?? ""),
        JSON.stringify(b?.tags ?? []),
        String(b?.notes ?? ""),
        String(b?.status ?? "to-read"),
        b?.corpus_id || b?.verified ? 1 : 0,
        String(b?.source ?? "manual"),
      );
    logActivity(user.id, "reference", `Added reference “${title.slice(0, 52)}”`);
    const row = db().prepare("SELECT * FROM papers WHERE id = ?").get(Number(info.lastInsertRowid));
    return ok({ paper: serialise(row) }, { status: 201 });
  } catch (e) {
    return handle(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const b = await req.json().catch(() => null);
    const id = Number(b?.id);
    if (!id) return bad("Reference id is required.");
    const owned = db().prepare("SELECT id FROM papers WHERE id = ? AND user_id = ?").get(id, user.id);
    if (!owned) return bad("Reference not found.", 404);
    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const f of ["status", "notes", "title", "authors", "venue", "doi", "url"]) {
      if (b[f] !== undefined) {
        sets.push(`${f} = ?`);
        vals.push(String(b[f]));
      }
    }
    if (b.tags !== undefined) {
      sets.push("tags = ?");
      vals.push(JSON.stringify(b.tags));
    }
    if (!sets.length) return bad("Nothing to update.");
    db().prepare(`UPDATE papers SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`).run(...vals, id, user.id);
    const row = db().prepare("SELECT * FROM papers WHERE id = ?").get(id);
    return ok({ paper: serialise(row) });
  } catch (e) {
    return handle(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return bad("Reference id is required.");
    db().prepare("DELETE FROM papers WHERE id = ? AND user_id = ?").run(id, user.id);
    return ok({ ok: true });
  } catch (e) {
    return handle(e);
  }
}

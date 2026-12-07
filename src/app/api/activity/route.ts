import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handle, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = db().prepare("SELECT * FROM activity WHERE user_id = ? ORDER BY id DESC LIMIT 40").all(user.id);
    return ok({ activity: rows });
  } catch (e) {
    return handle(e);
  }
}

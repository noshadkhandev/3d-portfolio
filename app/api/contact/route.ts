import { z } from "zod";
import { Resend } from "resend";
import { person, services } from "../../data";
const field = z.string().trim().min(2).max(140);
const schema = z.object({
  name: field,
  email: z.string().email().max(254),
  project: z.enum(services.map((s) => s[0])),
  budget: field,
  message: z.string().trim().min(10).max(4000),
});
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 24000
  )
    return new Response(null, { status: 400 });
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 422 });
  const { name, email, project, budget, message } = input.data;
  const from = process.env.CONTACT_FROM,
    key = process.env.RESEND_API_KEY;
  if (!from || !key) return new Response(null, { status: 503 });
  try {
    const result = await new Resend(key).emails.send({
      from,
      to: person.email,
      replyTo: email,
      subject: "Portfolio inquiry • " + project,
      text: [name, email, project, budget, message].join("\n\n"),
    });
    if (!result.error) return Response.json({ ok: true });
  } catch {}
  return new Response(null, { status: 502 });
}

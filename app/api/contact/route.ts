import { z } from "zod";
import { Resend } from "resend";
import { person, services } from "../../data";
const field = z.string().trim().min(2).max(140);
const schema = z.object({
  name: field,
  email: z.string().trim().email().max(254),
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
  const from = process.env.CONTACT_FROM?.trim(),
    key = process.env.RESEND_API_KEY?.trim();
  if (!from || !key || from.includes("@your-verified-domain.com")) {
    console.error("Contact email configuration missing or incomplete", {
      apiKeySet: Boolean(key),
      senderSet: Boolean(from && !from.includes("@your-verified-domain.com")),
    });
    return new Response(null, { status: 503 });
  }
  try {
    const result = await new Resend(key).emails.send({
      from,
      to: person.email,
      replyTo: email,
      subject: "Portfolio inquiry • " + project,
      text: [name, email, project, budget, message].join("\n\n"),
    });
    if (result.data?.id) return Response.json({ ok: true });
    console.error("Resend rejected contact email", result.error?.name);
  } catch {
    console.error("Contact email provider request failed");
  }
  return new Response(null, { status: 502 });
}

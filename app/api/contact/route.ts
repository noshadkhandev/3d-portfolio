import { z } from "zod";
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
  const site = new URL("/", req.url);
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + person.email, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Referer: site.href,
      },
      body: JSON.stringify({
        ...input.data,
        _subject: "Portfolio inquiry - " + input.data.project,
        _url: site.href,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json();
    if (/activat|confirm your email/i.test(result?.message ?? "")) {
      return Response.json({ ok: false, activation: true }, { status: 503 });
    }
    if (
      response.ok &&
      (result?.success === true || result?.success === "true")
    ) {
      return Response.json({ ok: true });
    }
    console.error("FormSubmit rejected inquiry", response.status);
  } catch {
    console.error("FormSubmit unavailable or returned an invalid response");
  }
  return new Response(null, { status: 502 });
}

import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OPENAI_API_KEY ist nicht konfiguriert." }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const image = formData.get("image") as File | null;
    if (!image) return NextResponse.json({ error: "Kein Bild erhalten." }, { status: 400 });
    if (!image.type.startsWith("image/")) return NextResponse.json({ error: "Ungültiges Dateiformat." }, { status: 400 });
    if (image.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Das Bild ist zu groß." }, { status: 400 });

    const bytes = Buffer.from(await image.arrayBuffer());
    const dataUrl = `data:${image.type};base64,${bytes.toString("base64")}`;
    const openai = new OpenAI({ apiKey });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: 1800,
      messages: [{
        role: "user",
        content: [
          { type: "text", text: "Du bist ein geduldiger Mathematiklehrer. Analysiere das Bild und löse jede sichtbare Aufgabe auf Deutsch. Lies Formeln sorgfältig ab. Erkläre jeden wichtigen Schritt verständlich, prüfe das Endergebnis kurz und kennzeichne unklare Stellen ausdrücklich. Verwende Klartext und optional Unicode-Symbole; verwende keine Markdown-Tabellen." },
          { type: "image_url", image_url: { url: dataUrl, detail: "high" } }
        ]
      }]
    });

    const solution = response.choices[0]?.message?.content;
    if (!solution) return NextResponse.json({ error: "Keine Lösung erhalten." }, { status: 502 });
    return NextResponse.json({ solution });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Die KI konnte die Aufgabe gerade nicht verarbeiten." }, { status: 500 });
  }
}

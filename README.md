# MathChecker

Eine Next.js-Webanwendung zum Hochladen von Mathematikaufgaben und zur Erstellung deutscher Schritt-für-Schritt-Lösungen mit OpenAI GPT-4o mini.

## Lokal starten

```bash
npm install
npm run dev
```

Lege eine `.env.local` mit folgendem Inhalt an:

```env
OPENAI_API_KEY=dein-api-schluessel
```

## Deployment auf Vercel

1. Repository mit Vercel verbinden.
2. Bei Vercel unter **Environment Variables** `OPENAI_API_KEY` hinzufügen.
3. Deploy starten.

Der Schlüssel wird nur serverseitig verwendet und wird niemals an den Browser übertragen.

"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";

type Result = { solution: string };

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [solution, setSolution] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function selectFile(nextFile?: File) {
    if (!nextFile) return;
    if (!nextFile.type.startsWith("image/")) {
      setError("Bitte wähle eine Bilddatei aus.");
      return;
    }
    if (nextFile.size > 10 * 1024 * 1024) {
      setError("Das Bild darf maximal 10 MB groß sein.");
      return;
    }
    setError("");
    setSolution("");
    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
  }

  function handleInput(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  }

  async function solve() {
    if (!file) return;
    setLoading(true);
    setError("");
    setSolution("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch("/api/solve", { method: "POST", body: formData });
      const data = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(data.error || "Die Lösung konnte nicht erstellt werden.");
      setSolution(data.solution);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ein unerwarteter Fehler ist aufgetreten.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <nav><div className="brand"><span>∑</span> MathChecker</div></nav>
      <section className="hero">
        <h1>Matheaufgabe lösen</h1>
        <p>Lade ein Foto deiner Aufgabe hoch und erhalte eine verständliche Lösung mit Rechenweg.</p>

        <div className="grid">
          <article className="card">
            <h2>1. Aufgabe hochladen</h2>
            <div
              className={`dropzone ${dragging ? "dragging" : ""} ${preview ? "has-preview" : ""}`}
              onDragOver={(event) => { event.prevent; setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <input ref={inputRef} type="file" accept="image/*" onChange={handleInput} hidden />
              {preview ? (
                <img src={preview} alt="Vorschau der Aufgabe" />
              ) : (
                <>
                  <div className="upload-icon">↑</div>
                  <strong>Foto hier ablegen</strong>
                  <span>oder klicken zum Auswählen</span>
                  <small>PNG, JPG oder WEBP · maximal 10 MB</small>
                </>
              )}
            </div>
            {file && <button className="replace" onClick={() => inputRef.current?.click()}>Anderes Bild wählen</button>}
            <button className="solve" onClick={solve} disabled={!file || loading}>
              {loading ? <><span className="spinner" /> Aufgabe wird geprüft…</> : "Lösung anzeigen"}
            </button>
          </article>

          <article className="card result">
            <h2>2. Lösung</h2>
            {error && <div className="error">{error}</div>}
            {solution ? (
              <div className="solution">{solution.split("\n").map((line, index) => <p key={index}>{line}</p>)}</div>
            ) : (
              <div className="empty">
                <div className="empty-icon">=</div>
                <strong>Noch keine Lösung</strong>
                <span>Deine Schritt-für-Schritt-Erklärung erscheint hier.</span>
              </div>
            )}
          </article>
        </div>
      </section>
    </main>
  );
}

"use client";

import { useState, useRef, type FormEvent } from "react";

export default function Home() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const text = value.trim();
    if (!text) {
      setError("Text must not be empty.");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!res.ok || !data?.ok) {
        setError(
          data?.error || "Something went wrong. Please try again.",
        );
        setSuccess(false);
        return;
      }

      setSuccess(true);
      setValue("");
    } catch {
      setError("Something went wrong. Please try again.");
      setSuccess(false);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#800000] p-4">
      <main className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-8 shadow-xl"
        >
          <h1 className="mb-1 text-2xl font-semibold text-[#800000]">
            Quick Survey
          </h1>
          <p className="mb-6 text-[#800000]/90">
            What should we improve at TAMU?
          </p>
          <div className="space-y-3">
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Your feedback..."
              className="w-full rounded-lg border-2 border-[#800000]/30 bg-white px-4 py-3 text-[#800000] placeholder:text-[#800000]/50 focus:border-[#800000] focus:outline-none focus:ring-2 focus:ring-[#800000]/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-[#800000]/50"
              disabled={loading}
              aria-label="Survey response"
            />
            {success && !error && (
              <p className="text-sm font-medium text-[#800000]">
                Submission received
              </p>
            )}
            {error && (
              <p className="text-sm font-medium text-red-600">
                {error}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#800000] px-4 py-3 font-medium text-white transition-colors hover:bg-[#600000] focus:outline-none focus:ring-2 focus:ring-[#800000] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit"}
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </form>
      </main>
    </div>
  );
}

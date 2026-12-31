"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-10 shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-[#132A1C]">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#526B5B]">
          {error?.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => reset()} className="gb-btn-primary">
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
          <Link href="/" className="gb-btn-secondary">
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}

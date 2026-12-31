"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "@/components/brand-logo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setSent(true);
      toast.success("Password reset instructions sent if the email exists.");
    } catch (err) {
      toast.error(err.message || "Unable to send reset request right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo className="mb-4" />
          <h1 className="text-2xl font-bold text-[#132A1C]">Forgot Password</h1>
          <p className="mt-1 text-sm text-[#526B5B]">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {sent ? (
          <div className="rounded-xl bg-[#E8F5EC] p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#14532D]" />
            <p className="mt-3 text-sm font-semibold text-[#132A1C]">Check your inbox</p>
            <p className="mt-1 text-xs text-[#526B5B]">
              If an account exists for <strong>{email}</strong>, a password reset link has been
              dispatched. (In local development, check the Next.js server logs.)
            </p>
            <Link href="/login" className="gb-btn-primary mt-5 w-full">
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#132A1C]">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="gb-input"
              />
            </div>
            <button type="submit" disabled={loading} className="gb-btn-primary w-full py-2.5">
              <Mail className="h-4 w-4" />
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "@/components/brand-logo";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (newPassword.length < 6 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword)) {
      toast.error("Password must be 6+ chars with an uppercase and lowercase letter.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await authClient.resetPassword({ newPassword, token });
      if (error) {
        toast.error(error.message || "Invalid or expired reset token.");
        return;
      }
      toast.success("Password updated! You can now log in.");
      router.push("/login");
    } catch (err) {
      toast.error(err.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo className="mb-4" />
          <h1 className="text-2xl font-bold text-[#132A1C]">Reset Password</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            className="gb-input"
          />
          <button type="submit" disabled={loading || !token} className="gb-btn-primary w-full">
            <Lock className="h-4 w-4" />
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm">
          <Link href="/login" className="font-semibold text-[#14532D] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F9F5]" />}>
      <ResetForm />
    </Suspense>
  );
}

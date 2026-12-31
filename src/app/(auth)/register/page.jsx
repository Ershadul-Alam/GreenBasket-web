"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";
import { authClient, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BrandLogo } from "@/components/brand-logo";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function validatePassword(password) {
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  return "";
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [storeName, setStoreName] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const pwErr = validatePassword(password);
    if (pwErr) {
      setPasswordError(pwErr);
      toast.error(pwErr);
      return;
    }
    setPasswordError("");

    if (role === "storeManager" && storeName.trim().length < 2) {
      toast.error("Please enter your Store Name to register as a Store Manager.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: photoUrl.trim() || undefined,
      });

      if (error) {
        toast.error(error.message || "Registration failed. This email may already be in use.");
        return;
      }

      // Safely finalize role & create assigned store if Store Manager
      const token = data?.token;
      if (token) {
        try {
          await apiFetch(
            "/api/auth/setup-role",
            {
              method: "POST",
              body: JSON.stringify({
                role,
                storeName: role === "storeManager" ? storeName.trim() : undefined,
              }),
            },
            token
          );
        } catch (roleErr) {
          console.warn("Role setup warning:", roleErr.message);
        }
      }

      // Assignment requirement: redirect to Login page after successful registration
      await signOut().catch(() => {});
      toast.success("Account created successfully! Please log in to continue.");
      router.push("/login");
    } catch (err) {
      toast.error(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (error) toast.error(error.message || "Google login is not configured yet.");
    } catch {
      toast.error("Google sign-in requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo className="mb-4" />
          <h1 className="text-2xl font-bold tracking-tight text-[#132A1C]">Create an account</h1>
          <p className="mt-1 text-sm text-[#526B5B]">
            Join GreenBasket as a Customer or Partner Store Manager.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-[#132A1C]">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="gb-input"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-[#132A1C]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="gb-input"
            />
          </div>

          <div>
            <label htmlFor="photoUrl" className="mb-1 block text-sm font-medium text-[#132A1C]">
              Photo URL <span className="text-xs text-[#526B5B]">(optional)</span>
            </label>
            <input
              id="photoUrl"
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="gb-input"
            />
          </div>

          <div>
            <label htmlFor="role" className="mb-1 block text-sm font-medium text-[#132A1C]">
              Account Type
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="gb-input"
            >
              <option value="customer">Normal User / Customer</option>
              <option value="storeManager">Store Manager</option>
            </select>
          </div>

          {role === "storeManager" && (
            <div>
              <label htmlFor="storeName" className="mb-1 block text-sm font-medium text-[#132A1C]">
                Your Store Name
              </label>
              <input
                id="storeName"
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Fresh Valley Market"
                className="gb-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-[#132A1C]">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordError(validatePassword(e.target.value));
              }}
              placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
              className="gb-input"
            />
            {passwordError ? (
              <p className="mt-1 text-xs font-medium text-red-600">{passwordError}</p>
            ) : (
              <p className="mt-1 text-xs text-[#526B5B]">
                At least 6 characters with an uppercase and lowercase letter.
              </p>
            )}
          </div>

          <button type="submit" disabled={loading} className="gb-btn-primary w-full py-2.5">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#D6E4DA]" />
          <span className="text-xs font-medium text-[#526B5B]">OR</span>
          <div className="h-px flex-1 bg-[#D6E4DA]" />
        </div>

        <button type="button" onClick={handleGoogleLogin} className="gb-btn-secondary w-full py-2.5">
          <GoogleIcon />
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-[#526B5B]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#14532D] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}

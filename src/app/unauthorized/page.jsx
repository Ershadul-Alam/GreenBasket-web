import Link from "next/link";
import { ShieldAlert, Home } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-10 shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-[#132A1C]">Unauthorized Access</h1>
        <p className="mt-2 text-sm text-[#526B5B]">
          You do not have permission to view this page. Please sign in with an authorized account.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="gb-btn-primary">
            <Home className="h-4 w-4" />
            Go Home
          </Link>
          <Link href="/login" className="gb-btn-secondary">
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}

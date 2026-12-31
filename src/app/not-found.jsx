import Link from "next/link";
import { Home, SearchX } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 text-center">
      <BrandLogo className="mb-8" />
      <div className="max-w-md rounded-2xl border border-[#D6E4DA] bg-white p-10 shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5EC] text-[#14532D]">
          <SearchX className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-bold text-[#132A1C]">404</h1>
        <h2 className="mt-2 text-lg font-semibold text-[#132A1C]">Page not found</h2>
        <p className="mt-2 text-sm text-[#526B5B]">
          The grocery aisle or page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="gb-btn-primary">
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <Link href="/shop" className="gb-btn-secondary">
            Browse Shop
          </Link>
        </div>
      </div>
    </main>
  );
}

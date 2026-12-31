import { ShoppingBasket } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-[#14532D] text-white shadow-md">
          <ShoppingBasket className="h-7 w-7" />
        </div>
        <div className="text-center">
          <p className="text-lg font-bold tracking-tight text-[#14532D]">
            Green<span className="text-[#16A34A]">Basket</span>
          </p>
          <p className="mt-1 text-xs text-[#526B5B]">Loading fresh groceries...</p>
        </div>
      </div>
    </div>
  );
}

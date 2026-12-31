import { Suspense } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AiAssistantWidget from "@/components/ai-assistant";

export default function RootPublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#526B5B]">
            Loading GreenBasket...
          </div>
        }
      >
        <main className="flex-1">{children}</main>
      </Suspense>
      <Footer />
      <AiAssistantWidget />
    </div>
  );
}

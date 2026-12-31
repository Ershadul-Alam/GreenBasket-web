"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes("@") || !form.message.trim()) {
      toast.error("Please fill out all fields.");
      return;
    }
    toast.success("Message sent! Our support team will reply within 24 hours.");
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">Get in Touch</p>
        <h1 className="gb-section-heading mt-1">Contact GreenBasket Support</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="space-y-5 rounded-2xl border border-[#D6E4DA] bg-[#14532D] p-7 text-white md:col-span-2">
          <h2 className="text-lg font-bold">We&apos;re here to help</h2>
          <p className="text-sm text-white/80">
            Questions about your grocery delivery, partner store onboarding, or a payment? Reach out
            anytime.
          </p>
          <div className="space-y-3 pt-2 text-sm text-white/90">
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#86EFAC]" />
              214 Meadow Lane, Greenfield District
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#86EFAC]" />
              +1 (555) 014-8890
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#86EFAC]" />
              support@greenbasket.market
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#D6E4DA] bg-white p-7 shadow-sm md:col-span-3"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Your Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="gb-input"
              placeholder="Alex Morgan"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="gb-input"
              placeholder="alex@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Message</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="gb-input"
              placeholder="How can we help you today?"
            />
          </div>
          <button type="submit" className="gb-btn-primary">
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

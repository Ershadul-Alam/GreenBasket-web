"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, Store, User } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function ProfilePage({ showStoreSection = false }) {
  const { sessionToken, sessionLoading } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStore, setSavingStore] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    image: "",
    phone: "",
    address: "",
    role: "",
    isActive: true,
  });
  const [store, setStore] = useState(null);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await apiFetch("/api/users/profile", {}, sessionToken);
        if (!active) return;
        const u = res.data?.user || {};
        setProfile({
          name: u.name || "",
          email: u.email || "",
          image: u.image || "",
          phone: u.phone || "",
          address: u.address || "",
          role: u.role || "customer",
          isActive: u.isActive !== false,
        });
        if (res.data?.store) {
          setStore(res.data.store);
        }
      } catch (err) {
        toast.error(err.message || "Failed to load profile.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionToken, sessionLoading]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      setSaving(true);
      await apiFetch(
        "/api/users/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: profile.name,
            image: profile.image,
            phone: profile.phone,
            address: profile.address,
          }),
        },
        sessionToken
      );
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveStore(e) {
    e.preventDefault();
    if (!store) return;
    try {
      setSavingStore(true);
      await apiFetch(
        "/api/stores/my-store",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: store.name,
            description: store.description,
            address: store.address,
            contactNumber: store.contactNumber,
            logo: store.logo,
          }),
        },
        sessionToken
      );
      toast.success("Store information updated!");
    } catch (err) {
      toast.error(err.message || "Failed to update store info.");
    } finally {
      setSavingStore(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-[#E8F5EC]" />
        <div className="h-64 w-full animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Profile Settings</h2>
        <p className="mt-1 text-sm text-[#526B5B]">
          Manage your personal contact information and account preferences.
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm"
      >
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-[#D6E4DA] pb-5">
          {profile.image ? (
            <img
              src={profile.image}
              alt={profile.name}
              className="h-16 w-16 rounded-full border border-[#D6E4DA] object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#14532D] text-xl font-bold text-white">
              <User className="h-7 w-7" />
            </span>
          )}
          <div>
            <h3 className="text-lg font-bold text-[#132A1C]">{profile.name || "Your Account"}</h3>
            <p className="text-sm text-[#526B5B]">{profile.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
                {profile.role === "storeManager" ? "Store Manager" : profile.role}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  profile.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
                }`}
              >
                {profile.isActive ? "Active" : "Deactivated"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Full Name</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="gb-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Email</label>
            <input type="email" value={profile.email} disabled className="gb-input bg-[#F7F9F5] opacity-75" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Photo URL</label>
            <input
              type="url"
              value={profile.image}
              onChange={(e) => setProfile({ ...profile, image: e.target.value })}
              placeholder="https://..."
              className="gb-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Phone Number</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+1 555 0100"
              className="gb-input"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Delivery Address</label>
            <textarea
              rows={2}
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              placeholder="Street address, city, postal code"
              className="gb-input"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="submit" disabled={saving} className="gb-btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </div>
      </form>

      {showStoreSection && store && (
        <form
          onSubmit={handleSaveStore}
          className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#D6E4DA] pb-4">
            <Store className="h-5 w-5 text-[#14532D]" />
            <h3 className="text-lg font-bold text-[#132A1C]">Assigned Store Details</h3>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Store Name</label>
              <input
                type="text"
                required
                value={store.name || ""}
                onChange={(e) => setStore({ ...store, name: e.target.value })}
                className="gb-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Contact Number</label>
              <input
                type="text"
                value={store.contactNumber || ""}
                onChange={(e) => setStore({ ...store, contactNumber: e.target.value })}
                className="gb-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Store Logo URL</label>
              <input
                type="url"
                value={store.logo || ""}
                onChange={(e) => setStore({ ...store, logo: e.target.value })}
                className="gb-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Store Address</label>
              <input
                type="text"
                value={store.address || ""}
                onChange={(e) => setStore({ ...store, address: e.target.value })}
                className="gb-input"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Description</label>
              <textarea
                rows={2}
                value={store.description || ""}
                onChange={(e) => setStore({ ...store, description: e.target.value })}
                className="gb-input"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={savingStore} className="gb-btn-primary">
              {savingStore ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Update Store
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

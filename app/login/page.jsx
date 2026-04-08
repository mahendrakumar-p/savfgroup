"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Barcode, Lock, Mail, RefreshCcw, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) throw loginError;

      // Successfully logged in
      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Invalid login credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-savf-bg p-4">
      <div className="w-full max-w-md space-y-8 rounded-3xl bg-white p-10 shadow-2xl border border-gray-100">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-xl border border-gray-50">
            <img src="/logo.webp" alt="SAVF Logo" className="h-full w-full object-contain" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 tracking-tight">SAVF GROUP</h2>
          <p className="mt-2 text-sm text-gray-500">Barcode Management System</p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-savf-primary transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 outline-none transition-all focus:ring-2 focus:ring-savf-primary/20 placeholder:text-gray-400"
                  placeholder="admin@savfgroup.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-savf-primary transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-3 text-gray-900 outline-none transition-all focus:ring-2 focus:ring-savf-primary/20 placeholder:text-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={18} className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember_me"
                name="remember_me"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-savf-primary focus:ring-savf-primary"
              />
              <label htmlFor="remember_me" className="ml-2 block text-sm text-gray-600">
                Remember me
              </label>
            </div>
            <div className="text-sm">
              <a href="#" className="font-semibold text-savf-primary hover:text-savf-primary-dark">
                Forgot password?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative flex w-full justify-center rounded-xl bg-savf-primary py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-savf-primary-dark active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? (
              <RefreshCcw size={20} className="animate-spin" />
            ) : (
              "Login to Dashboard"
            )}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-100"></span>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2 text-gray-400">Development Only</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="flex w-full justify-center rounded-xl border border-dashed border-savf-primary/30 py-3 text-sm font-bold text-savf-primary transition-all hover:bg-savf-primary/5"
          >
            Bypass Login (Skip Auth)
          </button>
        </form>

        <div className="text-center text-xs text-gray-400 pt-4">
           Only authorized personnel are permitted to access this system.
        </div>
      </div>
    </div>
  );
}

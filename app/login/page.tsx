"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAppData } from "@/context/AppContext";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

function LoginPage() {
  const router = useRouter();
  const { setIsAuth } = useAppData();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPswd, setShowPswd] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  useEffect(() => {
    const token = Cookies.get("adminToken");
    if(token) router.push("/");
  }, [router]);
    

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsLoggingIn(true);

    try {
      const username = formData.username.trim();
      const password = formData.password.trim();
      const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        toast.error("Invalid credentials");
        throw new Error("Invalid credentials");
      }

      const { token } = await response.json();
      if (!token) throw new Error("Token missing in response");

      Cookies.set("adminToken", token, {
        expires: 5,
        secure: true,
        path: "/",
      });
      document.cookie = `adminToken=${token}; path=/; SameSite=Lax`;
      setIsAuth(true);
      router.push("/");
      toast.success("Login Successful");
      
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
      {/* Background glow (same as homepage vibe) */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(56,189,248,0.12),transparent_60%),radial-gradient(circle_at_70%_10%,rgba(129,140,248,0.10),transparent_60%)]" />

      <div className="relative w-[460px] rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-cyan-500/10 px-10 py-12">
        {/* Logo */}
        <div className="flex justify-center">
          <Image
            src="/logo.png"
            alt="Testevy"
            width={120}
            height={48}
            priority
            className="object-contain"
          />
        </div>

        <h2 className="mt-8 mb-8 text-center text-3xl font-bold">
          Admin Login
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/80">
              Username
            </label>
            <input
              type="text"
              placeholder="Enter your username"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/80">
              Password
            </label>
            <div className="relative">
              <input
                type={showPswd ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowPswd(!showPswd)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
              >
                {showPswd ? (
                  <EyeOff className="h-5 w-5 cursor-pointer" />
                ) : (
                  <Eye className="h-5 w-5 cursor-pointer" />
                )}
              </button>
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={isLoggingIn}
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-cyan-500 to-indigo-500 px-6 py-3 text-sm font-semibold transition hover:opacity-90 disabled:opacity-60 shadow-lg shadow-cyan-500/20"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : (
              "Log In"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

export default LoginPage;

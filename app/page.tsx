"use client";

import { useState } from "react";
import Image from "next/image";
import Tests from "@/components/Companies";
import Questions from "@/components/Questions";
import { useAppData } from "@/context/AppContext";
import { LogOut } from "lucide-react";
const TABS = {
  COMPANIES: "COMPANIES",
  QUESTIONS: "QUESTION BANK",
} as const;

const HomePage = () => {
  const [active, setActive] = useState<(typeof TABS)[keyof typeof TABS]>(
    TABS.COMPANIES
  );

  const { logoutUser } = useAppData();

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_0%,rgba(56,189,248,0.10),transparent_60%),radial-gradient(circle_at_80%_0%,rgba(129,140,248,0.08),transparent_60%)]" />

          <div className="relative flex h-16 items-center justify-between">
            <Image
              src="/logo.png"
              alt="Testevy"
              width={120}
              height={48}
              priority
              className="object-contain"
            />

            <nav className="hidden md:flex items-center gap-3 text-xs font-semibold tracking-wider">
              {Object.values(TABS).map((tab) => {
                const isActive = tab === active;

                return (
                  <button
                    key={tab}
                    onClick={() => setActive(tab)}
                    className={`cursor-pointer rounded-full px-4 py-2 transition-all shadow-lg shadow-cyan-500/10 ${
                      isActive
                        ? "bg-linear-to-r from-cyan-500 to-indigo-500 text-white"
                        : "bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}

              {/* Logout Button */}
              <button
                onClick={logoutUser}
                className="cursor-pointer ml-2 rounded-full px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
              >
                <LogOut className="inline-block w-4 h-4 mr-2" />
                LOGOUT
              </button>
            </nav>
          </div>
        </div>
      </header>

      <section className="mx-auto mt-10 max-w-7xl px-6">
        <h1 className="mb-6 text-4xl font-bold">Admin Panel</h1>

        {active === TABS.COMPANIES && <Tests />}
        {active === TABS.QUESTIONS && <Questions />}
      </section>
      
    </main>
  );
};

export default HomePage;

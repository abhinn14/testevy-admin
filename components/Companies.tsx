"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/context/AppContext";
import { Loading } from "./Loading";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";


const CompanyPage: React.FC = () => {
  const { companies, setCompanies } = useAppData();
  const [loading, setLoading] = useState(true);
  const [error] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [companyName, setCompanyName] = useState("");

  const router = useRouter();

  useEffect(() => {
    setLoading(false);
  }, [companies]);

  const handleAddCompany = async () => {
    if(!companyName.trim()) {
      toast.error("Company name is required");
      return;
    }
    try {
      setCreating(true);
      const token = Cookies.get("adminToken");
      if(!token) {
        router.push("/login");
        return;
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/company/create`,
          {method: "POST", headers: {"Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: companyName }),
        }
      );

      if(!res.ok) throw new Error("Failed to create company");

      const data = await res.json(); // { id }

      const newCompany = {
        _id: data.id,
        name: companyName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setCompanies?.((prev) => [newCompany, ...prev]);

      toast.success("Company created");
      setShowCreateModal(false);
      setCompanyName("");
    } catch (err) {
      console.error(err);
      toast.error("Could not create company");
    } finally {
      setCreating(false);
    }
  };


  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if(e.key === "Escape") setShowCreateModal(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = showCreateModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showCreateModal]);


  if (loading || !companies) return <Loading />;
  if (error) return <p className="text-red-400">{error}</p>;
  if (companies.length === 0)
    return (
      <div className="flex items-center justify-between">
    <p className="text-blue-200">No companies available</p>
    <button
      onClick={() => setShowCreateModal(true)}
      disabled={creating}
      className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full
        bg-cyan-500/10 text-cyan-300
        border border-cyan-400/20
        hover:bg-cyan-500/20 hover:border-cyan-400/40
        transition-all disabled:opacity-50">
      <Plus size={16} />
      Add Company
    </button>
    {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-slate-900 p-6 border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setShowCreateModal(false)}
              className="cursor-pointer absolute right-4 top-4 text-white/60 hover:text-white">
              ✕
            </button>

            <h3 className="text-xl font-semibold text-blue-100">
              Add Company
            </h3>

            <p className="mt-1 text-sm text-blue-300">
              Enter the Company Name
            </p>

            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name"
              className="mt-4 w-full rounded-lg bg-black/40 border border-white/10
                        px-4 py-2 text-blue-100 placeholder:text-blue-400
                        focus:outline-none focus:border-blue-400/50"
              autoFocus
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={handleAddCompany}
                disabled={creating}
                className="cursor-pointer px-5 py-2 rounded-lg text-sm font-semibold
                          bg-blue-500/20 text-blue-300
                          border border-blue-400/30
                          hover:bg-blue-500/30 hover:border-blue-400/50
                          transition disabled:opacity-50">
                {creating ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
  </div>
    
  
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-blue-100 tracking-wide">
          Companies
        </h2>

      </div>

      {/* Company List */}
      <div className="flex flex-wrap gap-4">
        {companies.map((company) => (
          <button
            key={company._id}
            onClick={() => router.push(`/company/${company.name}`)}
            className="cursor-pointer
              px-5 py-2.5 rounded-xl
              bg-gradient-to-r from-blue-600/20 to-cyan-500/10
              border border-blue-500/20
              text-blue-100
              backdrop-blur-md
              hover:from-blue-600/40 hover:to-cyan-500/20
              hover:border-blue-400/40
              hover:shadow-[0_0_20px_rgba(59,130,246,0.35)]
              transition-all duration-200"
          >
            {company.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CompanyPage;

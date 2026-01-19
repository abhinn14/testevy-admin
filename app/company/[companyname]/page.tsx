"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { Test } from "@/context/AppContext";
import Cookies from "js-cookie";
import { Loading } from "@/components/Loading";
import { useAppData } from "@/context/AppContext";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";


const CompanyTestPage = () => {
  const { companyname } = useParams<{ companyname: string }>();
  const router = useRouter();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { companies } = useAppData();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    total_time_minutes: 60,
    mobile_cam_required: false,
  });

  useEffect(() => {
    if(!companyname) {
      setLoading(false);
      return;
    }

    const fetchTests = async () => {
      try {
        const token = Cookies.get("adminToken");
        if(!token) {
          setError("Unauthorized");
          setLoading(false);
          return;
        }
        const companyid = companies?.find(c => c.name === companyname)?._id;
        if(!companyid) {
          setError("Company not found");
          setLoading(false);
          return;
        }
        const res = await axios.get<Test[]>(
          `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/test/getAll/${companyid}`,
          {headers:{Authorization:`Bearer ${token}`}}
        );
        setTests(res.data);
      } catch (err) {
        setError("Failed to load tests");
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, [companyname]);

  const handleCreateTest = async () => {
    if (!form.title || form.total_time_minutes < 1) {
      toast.error("Title and valid duration are required");
      return;
    }

    try {
      setCreating(true);

      const token = Cookies.get("adminToken");
      if (!token) return router.push("/login");

      const companyId = companies?.find(c => c.name === companyname)?._id;
      if (!companyId) {
        toast.error("Company not found");
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/test/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            company_id: companyId,
            title: form.title,
            description: form.description || undefined,
            total_time_minutes: form.total_time_minutes,
            mobile_cam_required: form.mobile_cam_required,
          }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create test");
      }

      const data = await res.json();

      setTests(prev => [
        {
          _id: data.id,
          title: form.title,
          description: form.description,
          total_time_minutes: form.total_time_minutes,
          access_code: data.access_code,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);

      toast.success("Test created");
      setShowCreateModal(false);
      setForm({
        title: "",
        description: "",
        total_time_minutes: 60,
        mobile_cam_required: false,
      });
    } catch (err: any) {
      toast.error(err.message || "Could not create test");
    } finally {
      setCreating(false);
    }
  };


  return (
    <main className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <div className="sticky top-0 z-50 border-b border-white/10 bg-black overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.12),transparent_60%),radial-gradient(circle_at_80%_0%,rgba(129,140,248,0.10),transparent_60%)]" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-3xl font-bold">{companyname}</h1>

            <button
              onClick={() => router.push("/")}
              className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-wide
                        bg-white/5 text-white/70 hover:bg-white/10 transition"
            >
              ← Back to Admin Panel
            </button>
          </div>
        </div>
      </div>


      {/* CONTENT */}
      <section className="mx-auto mt-10 max-w-7xl px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-blue-100 tracking-wide">
            TESTS
          </h2>

          <button
            onClick={() => setShowCreateModal(true)}
            className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full
              bg-cyan-500/10 text-cyan-300
              border border-cyan-400/20
              hover:bg-cyan-500/20 hover:border-cyan-400/40
              transition-all"
          >
            <Plus size={16} />
            Add Test
          </button>
        </div>

        {loading && (
          <Loading />
        )}

        {error && (
          <p className="text-red-400">{error}</p>
        )}

        {!loading && !error && (
          <>
            {tests.length === 0 ? (
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-8 text-center text-blue-300">
                No tests.
              </div>
            ) : (
              <>
                
                <div className="grid gap-6 md:grid-cols-2">
                  {tests.map((test) => (
                    <button
                      key={test._id}
                      onClick={() =>
                        router.push(`/company/${companyname}/test/${test._id}`)
                      }
                      className="w-full text-left cursor-pointer
                        rounded-xl p-6
                        bg-gradient-to-br from-blue-600/20 to-cyan-500/10
                        border border-blue-500/20
                        backdrop-blur-md
                        hover:border-blue-400/40
                        hover:shadow-[0_0_30px_rgba(59,130,246,0.35)]
                        transition-all
                      ">
                      <div className="flex justify-between items-start">
                        <h3 className="text-lg font-semibold text-blue-100">
                          {test.title}
                        </h3>
                        <span className="text-sm text-blue-300">
                          {test.total_time_minutes} min
                        </span>
                      </div>

                      {test.description && (
                        <p className="mt-2 text-sm text-blue-200/80">
                          {test.description}
                        </p>
                      )}

                      <div className="mt-4 flex justify-between items-center text-xs text-blue-300/70">
                        <span>
                          Access Code:{" "}
                          <span className="font-mono text-blue-200">
                            {test.access_code}
                          </span>
                        </span>

                        <span>
                          {new Date(test.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-xl bg-slate-900 rounded-2xl
                      border border-white/10
                      max-h-[90vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 overflow-y-auto max-h-[90vh]">
              <h3 className="text-xl font-semibold text-blue-100 mb-4">
                Add Test
              </h3>

              {/* TITLE */}
              <input
                className="w-full rounded-lg bg-black/40 border border-white/10
                          px-4 py-2 text-blue-100"
                placeholder="Test title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />

              {/* DESCRIPTION */}
              <textarea
                className="mt-3 w-full rounded-lg bg-black/40 border border-white/10
                          px-4 py-2 text-blue-100"
                placeholder="Description (optional)"
                rows={3}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />

              {/* DURATION */}
              <input
                type="number"
                min={1}
                className="mt-3 w-full rounded-lg bg-black/40 border border-white/10
                          px-4 py-2 text-blue-100"
                placeholder="Duration (minutes)"
                value={form.total_time_minutes}
                onChange={e =>
                  setForm({ ...form, total_time_minutes: Number(e.target.value) })
                }
              />

              {/* MOBILE CAM */}
              <label className="mt-4 flex items-center gap-2 text-blue-200 text-sm">
                <input
                  type="checkbox"
                  checked={form.mobile_cam_required}
                  onChange={e =>
                    setForm({ ...form, mobile_cam_required: e.target.checked })
                  }
                />
                Mobile camera required
              </label>

              {/* ACTIONS */}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="cursor-pointer px-4 py-2 text-white/70 hover:bg-white/5 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  onClick={handleCreateTest}
                  disabled={creating}
                  className="cursor-pointer px-5 py-2 rounded-lg
                            bg-blue-500/20 text-blue-300
                            border border-blue-400/30
                            hover:bg-blue-500/30
                            disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Test"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
};

export default CompanyTestPage;

"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import type { Question, QuestionFull } from "@/context/AppContext";
import { Loading } from "@/components/Loading";
import { toast } from "react-hot-toast";
import { Plus } from "lucide-react";


const Questions: React.FC = () => {
  const router = useRouter();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionFull | null>(null);
  const [questionLoading, setQuestionLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: "",
    type: "MCQ" as "MCQ" | "CODING",
    difficulty: "" as "" | "EASY" | "MEDIUM" | "HARD",
    question: "",

    // MCQ
    options: ["", ""],
    correctOption: 0,

    // CODING
    codeTemplates: [{ language: "python" as const, template: "" }],
    testCases: [{ input: "", output: "", isHidden: false }],

    // COMMON
    tags: "",
  });


  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = Cookies.get("adminToken");
        const res = await axios.get<Question[]>(
          `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/question/getAll`,
          {            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Backend already sorts by createdAt DESC
        setQuestions(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load questions");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedQuestion(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedQuestion ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedQuestion]);

  const buildPayload = () => {
    const payload: any = {
      title: form.title,
      type: form.type,
      difficulty: form.difficulty || undefined,
      tags: form.tags
        ? form.tags.split(",").map(t => t.trim()).filter(Boolean)
        : [],
      content: {
        question: form.question,
      },
    };

    if (form.type === "MCQ") {
      payload.content.options = form.options;
      payload.correctAnswer = {
        optionIndex: form.correctOption,
      };
    }

    if (form.type === "CODING") {
      payload.content.codeTemplates = form.codeTemplates.filter(ct => ct.template.trim());
      payload.content.testCases = form.testCases;
    }

    return payload;
  };

  const handleCreateQuestion = async () => {
    if (!form.title || !form.question) {
      toast.error("Title and question are required");
      return;
    }

    try {
      setCreating(true);
      const token = Cookies.get("adminToken");
      if (!token) {
        router.push("/login");
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/question/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(buildPayload()),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create question");
      }

      const data = await res.json(); // { id }

      setQuestions(prev => [
        {
          _id: data.id,
          title: form.title,
          type: form.type,
          difficulty: form.difficulty || undefined,
          tags: [],
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);

      toast.success("Question created");
      setShowCreateModal(false);
    } catch (err: any) {
      toast.error(err.message || "Could not create question");
    } finally {
      setCreating(false);
    }
  };


  if(loading) return <Loading/>;
  if(error) return <p className="text-red-400">{error}</p>;
  

  const openQuestion = async (questionId: string) => {
    if(questionLoading) return;
    try {
      setQuestionLoading(true);
      const token = Cookies.get("adminToken");

      if (!token) {
        router.push("/login");
        return;
      }

      const res = await axios.get<QuestionFull>(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/question/get/${questionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSelectedQuestion(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setQuestionLoading(false);
    }
  };


  return (
  <div className="space-y-6">
    {/* HEADER */}
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-semibold text-blue-100 tracking-wide">
        Questions
      </h2>

      <button
        onClick={() => setShowCreateModal(true)}
        className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full
          bg-cyan-500/10 text-cyan-300
          border border-cyan-400/20
          hover:bg-cyan-500/20 hover:border-cyan-400/40
          transition-all">
        <Plus size={16} />
        Add Question
      </button>
    </div>

    {/* QUESTIONS LIST */}
    {questions.length === 0 ? (
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-6 text-center text-blue-300">
        No questions
      </div>
    ) : (
      <div className="grid gap-4 md:grid-cols-2 pb-4">
        {questions.map((question) => (
          <button
            key={question._id}
            onClick={() => openQuestion(question._id)}
            className="cursor-pointer text-left rounded-xl p-5
              bg-gradient-to-br from-blue-600/20 to-cyan-500/10
              border border-blue-500/20 backdrop-blur-md
              hover:border-blue-400/40
              hover:shadow-[0_0_25px_rgba(59,130,246,0.35)]
              transition-all">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-medium text-blue-100">
                {question.title}
              </h3>
              <span className="text-xs font-semibold text-blue-300">
                {question.type}
              </span>
            </div>

            <div className="mt-3 flex gap-3 text-xs">
              {question.difficulty && (
                <span className="rounded-full px-3 py-1 bg-white/5 text-blue-200">
                  {question.difficulty}
                </span>
              )}
              <span className="text-blue-300/70">
                {new Date(question.createdAt).toLocaleDateString()}
              </span>
            </div>
          </button>
        ))}
      </div>
    )}

    {/* VIEW QUESTION MODAL */}
    {selectedQuestion && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        onClick={() => setSelectedQuestion(null)}
      >
        <div
          className="relative w-full max-w-3xl rounded-2xl bg-slate-900 p-6 border border-white/10"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setSelectedQuestion(null)}
            className="cursor-pointer absolute right-4 top-4 text-white/60 hover:text-white"
          >
            ✕
          </button>

          {questionLoading ? (
            <Loading />
          ) : (
            <>
              <h2 className="text-2xl font-bold text-blue-100">
                {selectedQuestion.title}
              </h2>

              <div className="mt-2 flex gap-3 text-sm text-blue-300">
                <span>{selectedQuestion.type}</span>
                {selectedQuestion.difficulty && (
                  <span>{selectedQuestion.difficulty}</span>
                )}
              </div>

              <p className="mt-4 text-blue-200">
                {selectedQuestion.content.question}
              </p>

              {/* MCQ */}
              {selectedQuestion.type === "MCQ" &&
                selectedQuestion.content.options && (
                  <ul className="mt-4 space-y-2">
                    {selectedQuestion.content.options.map((opt, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-white/10 bg-white/5 p-3"
                      >
                        {String.fromCharCode(65 + i)}. {opt}
                      </li>
                    ))}
                  </ul>
                )}

              {/* CODING */}
              {selectedQuestion.type === "CODING" &&
                selectedQuestion.content.testCases && (
                  <div className="mt-4 space-y-3">
                    <h4 className="font-semibold text-blue-100">
                      Test Cases
                    </h4>
                    {selectedQuestion.content.testCases.map((tc, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-black/40 p-3 text-sm text-blue-200"
                      >
                        <div>Input: {tc.input}</div>
                        <div>Output: {tc.output}</div>
                        {tc.isHidden && (
                          <div className="mt-1 inline-block rounded bg-yellow-500/20 px-2 py-1 text-xs text-yellow-200">
                            Hidden
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

              {selectedQuestion.type === "CODING" &&
                selectedQuestion.content.codeTemplates && (
                  <div className="mt-4 space-y-3">
                    <h4 className="font-semibold text-blue-100">Code Templates</h4>
                    {selectedQuestion.content.codeTemplates.map((ct, i) => (
                      <div key={i} className="rounded-lg bg-black/40 p-3 text-sm text-blue-200 space-y-2">
                        <div className="text-xs uppercase tracking-wide text-blue-300/80">
                          {ct.language}
                        </div>
                        <pre className="whitespace-pre-wrap break-words text-blue-100 bg-black/30 p-2 rounded border border-white/10">
{ct.template}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    )}

    {/* ================= CREATE MODAL ================= */}

      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="
              bg-slate-900 rounded-2xl w-full max-w-xl
              border border-white/10
              max-h-[90vh] overflow-hidden
            "
            onClick={e => e.stopPropagation()}
          >

            <div className="p-6 overflow-y-auto max-h-[90vh]">

            <h3 className="text-xl text-blue-100 mb-4">Add Question</h3>

            {/* TYPE + DIFFICULTY */}
            <div className="flex gap-3">
              <select
                value={form.type}
                onChange={e =>
                  setForm({ ...form, type: e.target.value as any })
                }
                className="w-1/2 bg-black/40 border border-white/10 p-2 rounded"
              >
                <option value="MCQ">MCQ</option>
                <option value="CODING">CODING</option>
              </select>

              <select
                value={form.difficulty}
                onChange={e =>
                  setForm({ ...form, difficulty: e.target.value as any })
                }
                className="w-1/2 bg-black/40 border border-white/10 p-2 rounded"
              >
                <option value="">Difficulty</option>
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
              </select>
            </div>

            {/* TITLE + QUESTION */}
            <input
              className="mt-3 w-full bg-black/40 border border-white/10 p-2 rounded"
              placeholder="Title"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />

            <textarea
              className="mt-3 w-full bg-black/40 border border-white/10 p-2 rounded"
              placeholder="Question"
              rows={3}
              value={form.question}
              onChange={e => setForm({ ...form, question: e.target.value })}
            />

            {/* TAGS */}
            <input
              className="mt-3 w-full bg-black/40 border border-white/10 p-2 rounded"
              placeholder="Tags (comma separated)"
              value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })}
            />

            {/* MCQ */}
            {form.type === "MCQ" && (
              <div className="mt-4 space-y-2">
                {form.options.map((opt, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className="flex-1 bg-black/40 border border-white/10 p-2 rounded"
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={e => {
                        const opts = [...form.options];
                        opts[i] = e.target.value;
                        setForm({ ...form, options: opts });
                      }}
                    />
                    {form.options.length > 2 && (
                      <button
                        onClick={() =>
                          setForm({
                            ...form,
                            options: form.options.filter((_, idx) => idx !== i),
                          })
                        }
                        className="text-red-400"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={() =>
                    setForm({ ...form, options: [...form.options, ""] })
                  }
                  className="text-blue-300 text-sm"
                >
                  + Add option
                </button>

                <select
                  value={form.correctOption}
                  onChange={e =>
                    setForm({
                      ...form,
                      correctOption: Number(e.target.value),
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 p-2 rounded"
                >
                  {form.options.map((_, i) => (
                    <option key={i} value={i}>
                      Correct option {String.fromCharCode(65 + i)}
                    </option>
                  ))}
                </select>

              </div>
            )}

            {/* CODING */}
            {form.type === "CODING" && (
              <div className="mt-4 space-y-2">
                {form.codeTemplates.map((ct, i) => (
                  <div key={i} className="space-y-2 rounded border border-white/10 p-2 bg-black/30">
                    <div className="flex gap-2">
                      <select
                        className="w-1/3 bg-black/40 border border-white/10 p-2 rounded"
                        value={ct.language}
                        onChange={e => {
                          const cts = [...form.codeTemplates];
                          cts[i].language = e.target.value as any;
                          setForm({ ...form, codeTemplates: cts });
                        }}
                      >
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                        <option value="python">Python</option>
                        <option value="javascript">JavaScript</option>
                        <option value="c">C</option>
                      </select>
                      {form.codeTemplates.length > 1 && (
                        <button
                          onClick={() =>
                            setForm({
                              ...form,
                              codeTemplates: form.codeTemplates.filter((_, idx) => idx !== i),
                            })
                          }
                          className="text-red-400"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <textarea
                      className="w-full bg-black/40 border border-white/10 p-2 rounded"
                      placeholder="Code template"
                      value={ct.template}
                      onChange={e => {
                        const cts = [...form.codeTemplates];
                        cts[i].template = e.target.value;
                        setForm({ ...form, codeTemplates: cts });
                      }}
                    />
                  </div>
                ))}

                <button
                  onClick={() =>
                    setForm({
                      ...form,
                      codeTemplates: [...form.codeTemplates, { language: "python", template: "" }],
                    })
                  }
                  className="text-blue-300 text-sm"
                >
                  + Add code template
                </button>

                {form.testCases.map((tc, i) => (
                  <div key={i} className="space-y-2 rounded border border-white/10 p-2 bg-black/30">
                    <div className="flex gap-2">
                      <input
                        className="w-1/2 bg-black/40 border border-white/10 p-2 rounded"
                        placeholder="Input"
                        value={tc.input}
                        onChange={e => {
                          const tcs = [...form.testCases];
                          tcs[i].input = e.target.value;
                          setForm({ ...form, testCases: tcs });
                        }}
                      />
                      <input
                        className="w-1/2 bg-black/40 border border-white/10 p-2 rounded"
                        placeholder="Output"
                        value={tc.output}
                        onChange={e => {
                          const tcs = [...form.testCases];
                          tcs[i].output = e.target.value;
                          setForm({ ...form, testCases: tcs });
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm text-blue-200">
                        <input
                          type="checkbox"
                          checked={tc.isHidden}
                          onChange={e => {
                            const tcs = [...form.testCases];
                            tcs[i].isHidden = e.target.checked;
                            setForm({ ...form, testCases: tcs });
                          }}
                        />
                        Hidden test case
                      </label>
                      {form.testCases.length > 1 && (
                        <button
                          onClick={() =>
                            setForm({
                              ...form,
                              testCases: form.testCases.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                          className="text-red-400"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  onClick={() =>
                    setForm({
                      ...form,
                      testCases: [
                        ...form.testCases,
                        { input: "", output: "", isHidden: false },
                      ],
                    })
                  }
                  className="text-blue-300 text-sm"
                >
                  + Add test case
                </button>
              </div>
            )}

            {/* ACTIONS */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="cursor-pointer text-white/70"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateQuestion}
                disabled={creating}
                className="cursor-pointer px-4 py-2 bg-blue-500/20 text-blue-300 rounded"
              >
                {creating ? "Creating..." : "Create"}
              </button>
            </div>
          </div>

          </div>
        </div>
      )}
  </div>
);

};

export default Questions;

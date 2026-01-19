"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { Loading } from "@/components/Loading";
import type { TestDetail, TestQuestion, QuestionFull, Question } from "@/context/AppContext";


const TestPage = () => {
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionFull | null>(null);
  const [questionLoading, setQuestionLoading] = useState(false);
  const { companyname, testid } = useParams<{
    companyname: string;
    testid: string;
  }>();

  const router = useRouter();
  const [test, setTest] = useState<TestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddQModal, setShowAddQModal] = useState(false);
  const [bankQuestions, setBankQuestions] = useState<Question[]>([]);
  const [selectedBank, setSelectedBank] = useState<Record<string, number>>({});
  const [bankLoading, setBankLoading] = useState(false);
  

  const fetchQuestionBank = async () => {
    try {
      setBankLoading(true);
      const token = Cookies.get("adminToken");

      const res = await axios.get<Question[]>(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/question/getAll`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setBankQuestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setBankLoading(false);
    }
  };

  useEffect(() => {
    if(!testid) return;

    const fetchTest = async () => {
      try {
        const token = Cookies.get("adminToken");
        if(!token) {
          router.push("/login");
          return;
        }
        const res = await axios.get<TestDetail>(
          `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/test/get/${testid}`,
          {headers: {Authorization: `Bearer ${token}`}}
        );
        setTest(res.data);
        document.title = res.data.title;
      } catch (err) {
        setError("Failed to load test");
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [testid]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedQuestion(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);


  const openQuestion = async (questionId?: string) => {
    if(!questionId) return;
    if(!/^[a-f\d]{24}$/i.test(questionId)) return;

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


  const saveQuestionsToTest = async () => {
    try {
      const token = Cookies.get("adminToken");
      if (!token || !test) return;

      const existing = test.questions.map(q => ({
        question: q._id,
        order_index: q.order_index,
        marks: q.marks,
      }));

      const newQuestions = Object.entries(selectedBank).map(
        ([qid, marks], idx) => ({
          question: qid,
          order_index: existing.length + idx + 1,
          marks,
        })
      );

      await axios.put(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/test/update/${testid}`,
        { questions: [...existing, ...newQuestions] },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Re-fetch test to stay consistent with backend
      const refreshed = await axios.get<TestDetail>(
        `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/test/get/${testid}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTest(refreshed.data);
      setShowAddQModal(false);
      setSelectedBank({});
    } catch (err) {
      console.error(err);
    }
  };



  return (
    <main className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.12),transparent_60%),radial-gradient(circle_at_80%_0%,rgba(129,140,248,0.10),transparent_60%)]" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-3xl font-bold">{companyname}</h1>
            <button
              onClick={() => router.push(`/company/${companyname}`)}
              className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold
                         bg-white/5 text-white/70 hover:bg-white/10 transition">
              ← Back to {companyname} Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <section className="mx-auto mt-10 max-w-7xl px-6">
        {loading && <Loading />}

        {error && <p className="text-red-400">{error}</p>}

        {!loading && test && (
          <>
            {/* TEST META */}
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-8">
              <h2 className="text-3xl font-bold text-blue-100">
                {test.title}
              </h2>

              {test.description && (
                <p className="mt-3 text-blue-200/80">
                  {test.description}
                </p>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm text-blue-300">
                <div>
                  <span className="text-blue-400">Duration:</span>{" "}
                  {test.total_time_minutes} minutes
                </div>

                <div>
                  <span className="text-blue-400">Access Code:</span>{" "}
                  <span className="font-mono text-blue-200">
                    {test.access_code}
                  </span>
                </div>

                <div>
                  <span className="text-blue-400">Mobile Cam:</span>{" "}
                  {test.mobile_cam_required ? "Required" : "Not Required"}
                </div>

                <div>
                  <span className="text-blue-400">Questions:</span>{" "}
                  {test.questions.length}
                </div>
              </div>
            </div>

            {/* QUESTIONS */}
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-blue-100">Questions</h3>

                <button
                  onClick={() => {
                    setShowAddQModal(true);
                    fetchQuestionBank();
                  }}
                  className="cursor-pointer rounded-full px-4 py-2 text-sm
                    bg-cyan-500/10 text-cyan-300
                    border border-cyan-400/20
                    hover:bg-cyan-500/20 transition"
                >
                  + Add Questions
                </button>
              </div>


              {test.questions.length === 0 ? (
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-6 text-blue-300">
                  No questions added yet
                </div>
              ) : (
                <div className="space-y-4">
                  {test.questions.map((q: TestQuestion) => (
                    <div
                      key={q._id} onClick={() => {
                                    if (!q._id) return;
                                    openQuestion(q._id);
                                  }}
                      className="cursor-pointer rounded-xl border border-white/10 bg-white/5 p-5
                                 hover:border-blue-400/30 hover:bg-white/10 transition">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-blue-100">
                            {q.order_index}. {q.title}
                          </h4>

                          <div className="mt-1 flex gap-3 text-xs text-blue-300">
                            <span>{q.type}</span>
                            {q.difficulty && (
                              <span>{q.difficulty}</span>
                            )}
                            <span>{q.marks} marks</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {selectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 p-6 border border-white/10">

            {/* Close */}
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
                  <span>{selectedQuestion.type}&nbsp;&nbsp;&nbsp;|</span>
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
                      <h4 className="font-semibold text-blue-100">Test Cases</h4>
                      {selectedQuestion.content.testCases.map((tc, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-black/40 p-3 text-sm text-blue-200"
                        >
                          <div>Input: {tc.input}</div>
                          <div>Output: {tc.output}</div>
                        </div>
                      ))}
                    </div>
                  )}

                {/* Explanation */}
                {selectedQuestion.correctAnswer?.explanation && (
                  <div className="mt-4 rounded-lg bg-blue-500/10 p-4 text-blue-200">
                    <strong>Explanation:</strong>{" "}
                    {selectedQuestion.correctAnswer.explanation}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {showAddQModal && (
  <div
    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"
    onClick={() => setShowAddQModal(false)}
  >
    <div
      className="w-full max-w-3xl max-h-[85vh]
        overflow-y-auto rounded-2xl bg-slate-900 p-6
        border border-white/10"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-blue-100">
          Add Questions
        </h3>

        <button
          onClick={() => setShowAddQModal(false)}
          className="text-white/60 hover:text-white"
        >
          ✕
        </button>
      </div>

      {bankLoading ? (
          <Loading />
        ) : (
          <div className="space-y-3">
            {bankQuestions.map(q => {
              const alreadyAdded = test?.questions.some(tq => tq._id === q._id);
              return (
                <div
                  key={`${q._id}`}
                  className="flex items-center justify-between
                    rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <div>
                    <div className="font-medium text-blue-100">
                      {q.title}
                    </div>
                    <div className="text-xs text-blue-300">
                      {q.type} {q.difficulty && `• ${q.difficulty}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      placeholder="Marks"
                      disabled={alreadyAdded}
                      className="w-20 bg-black/40 border border-white/10
                        rounded px-2 py-1 text-sm disabled:opacity-40"
                      onChange={e =>
                        setSelectedBank(prev => ({
                          ...prev,
                          [q._id]: Number(e.target.value),
                        }))
                      }
                    />

                    <input
                      type="checkbox"
                      disabled={alreadyAdded}
                      checked={alreadyAdded || q._id in selectedBank}
                      onChange={e => {
                        if (alreadyAdded) return;
                        setSelectedBank(prev => {
                          const copy = { ...prev };
                          if (e.target.checked) copy[q._id] ||= 1;
                          else delete copy[q._id];
                          return copy;
                        });
                      }}
                    />

                    {alreadyAdded && (
                      <span className="text-xs text-green-400">
                        Added
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setShowAddQModal(false)}
            className="text-white/70"
          >
            Cancel
          </button>

          <button
            onClick={saveQuestionsToTest}
            className="cursor-pointer px-5 py-2 rounded-lg
              bg-blue-500/20 text-blue-300
              border border-blue-400/30
              hover:bg-blue-500/30"
          >
            Add Selected
          </button>
        </div>
      </div>
    </div>
  )}



    </main>
  );
};

export default TestPage;

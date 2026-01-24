"use client";

import {
  useContext,
  createContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast, { Toaster } from "react-hot-toast";



export interface BaseDocument {
  _id: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Company extends BaseDocument {
  name: string;
}

export type QuestionType = "MCQ" | "CODING";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type ProgrammingLanguage = "cpp" | "java" | "python" | "javascript" | "c";

export interface Question extends BaseDocument {
  title: string;
  type: QuestionType;
  difficulty?: Difficulty;
  tags: string[];
}

export interface QuestionFull extends Question {
  content: {
    question: string;
    options?: string[];
    codeTemplates?: {
      language: ProgrammingLanguage;
      template: string;
    }[];
    testCases?: {
      input: string;
      output: string;
      isHidden?: boolean;
    }[];
  };
  correctAnswer?: {
    optionIndex?: number;
  };
}

export interface TestQuestion {
  _id: string;
  title: string;
  type: QuestionType;
  difficulty?: Difficulty;
  tags: string[];
  order_index: number;
  marks: number;
}

export interface Test extends BaseDocument {
  title: string;
  description?: string;
  total_time_minutes: number;
  access_code: string;
}

export interface TestDetail extends Test {
  company: string;
  mobile_cam_required: boolean;
  questions: TestQuestion[];
}

/* =======================
   Context
======================= */

interface AppContextType {
  isAuth: boolean;
  setIsAuth: (auth: boolean) => void;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  logoutUser: () => Promise<void>;
  companies: Company[];
  setCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

/* =======================
   Provider
======================= */

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState<Company[]>([]);
  const router = useRouter();

  /* ---------- Auth bootstrap ---------- */
  useEffect(() => {
    const token = Cookies.get("adminToken");

    if (!token) {
      setIsAuth(false);
      setLoading(false);
      router.push("/login");
      return;
    }

    setIsAuth(true);
    setLoading(false);
  }, [router]);

  /* ---------- Fetch companies (auth-guarded) ---------- */
  useEffect(() => {
    if (!isAuth) return;

    const fetchCompanies = async () => {
      try {
        const token = Cookies.get("adminToken");
        if (!token) return;

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_ADMIN_SERVICE}/api/company/getAll`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          const text = await res.text();

          if (res.status === 401 || res.status === 403) {
            Cookies.remove("adminToken");
            setIsAuth(false);
            setCompanies([]);
            toast.error("Session expired. Please login again.");
            router.push("/login");
            return;
          }

          throw new Error(text);
        }

        const data = await res.json();
        setCompanies(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.companies)
            ? data.companies
            : []
        );
      } catch (err) {
        console.error("Failed to fetch companies", err);
        setCompanies([]);
      }
    };

    fetchCompanies();
  }, [isAuth, router]);

  /* ---------- Logout ---------- */
  async function logoutUser() {
    Cookies.remove("adminToken");
    setIsAuth(false);
    setCompanies([]);
    router.push("/login");
    toast.success("Logged out");
  }

  return (
    <AppContext.Provider
      value={{
        isAuth,
        setIsAuth,
        loading,
        setLoading,
        logoutUser,
        companies,
        setCompanies,
      }}
    >
      {children}
      <Toaster position="top-right" />
    </AppContext.Provider>
  );
};

export const useAppData = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within AppProvider");
  }
  return context;
};

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { apiError } from "@/services/api";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(apiError(err, "Request failed. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-taskflow-canvas p-4">
      <div className="w-full max-w-[380px]">
        <div className="mb-3 flex items-center justify-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#6c63d9] text-[11px] font-bold text-white shadow-sm">
            T
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-[#25262b]">
            TaskFlow
          </span>
        </div>

        <div className="rounded-[13px] border border-[#e4e5e8] bg-white p-5 shadow-shell">
          <div className="mb-4">
            <h1 className="text-[15px] font-semibold tracking-[-0.01em] text-[#25262b]">
              {isRegister ? "Create your workspace" : "Welcome back"}
            </h1>
            <p className="mt-1 text-[10px] leading-relaxed text-[#92949b]">
              {isRegister
                ? "Start planning projects and shipping work with your team."
                : "Sign in to pick up where your team left off."}
            </p>
          </div>

          <form className="space-y-2.5" onSubmit={submit}>
            {error ? (
              <div
                role="alert"
                className="rounded-md border border-[#f3d3d3] bg-[#fdf4f4] px-2 py-1.5 text-[9.5px] leading-relaxed text-[#b23b3b]"
              >
                {error}
              </div>
            ) : null}

            {isRegister ? (
              <label className="block">
                <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
                  Full name
                </span>
                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <Input
                    className="h-8 pl-7 text-[10.5px]"
                    placeholder="Johnny Smith"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
              </label>
            ) : null}

            <label className="block">
              <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
                Email address
              </span>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <Input
                  type="email"
                  className="h-8 pl-7 text-[10.5px]"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
                Password
              </span>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <Input
                  type="password"
                  className="h-8 pl-7 text-[10.5px]"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : 1}
                  maxLength={72}
                  required
                />
              </div>
              {isRegister ? (
                <span className="mt-1 block text-[8.5px] text-[#a0a2a9]">
                  Use at least 8 characters.
                </span>
              ) : null}
            </label>

            <Button
              type="submit"
              className="mt-1 h-8 w-full text-[10.5px]"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : null}
              {isRegister ? "Create account" : "Sign in"}
              {!loading ? (
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              ) : null}
            </Button>
          </form>

          <div className="mt-3 flex items-center justify-between text-[9px]">
            <span className="text-[#92949b]">
              {isRegister ? "Already have an account?" : "New to TaskFlow?"}
            </span>
            <Link
              to={isRegister ? "/login" : "/register"}
              className="font-medium text-[#6c63d9] transition-colors hover:text-[#4f48ae]"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1 text-[8.5px] text-[#92949b]">
          <ShieldCheck className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          Projects and tasks are private to your account.
        </div>
      </div>
    </div>
  );
}

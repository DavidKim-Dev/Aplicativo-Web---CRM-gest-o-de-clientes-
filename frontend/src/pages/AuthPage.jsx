import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH } from "@/constants/testIds";
import { ArrowRight, Sparkle } from "lucide-react";

const HERO_IMG =
  "https://images.pexels.com/photos/921290/pexels-photo-921290.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export default function AuthPage({ mode = "login" }) {
  const isLogin = mode === "login";
  const { login, register, error, setError } = useAuth();
  const [email, setEmail] = useState(isLogin ? "dkim.projetos@gmail.com" : "");
  const [password, setPassword] = useState(isLogin ? "SeuCRM@2026" : "");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const ok = isLogin
      ? await login(email, password)
      : await register(name, email, password);
    setLoading(false);
    if (ok) navigate("/");
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-zinc-50">
      {/* Left: form */}
      <div className="flex items-center justify-center px-6 py-16 lg:px-16">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-14">
            <div className="h-9 w-9 rounded-md bg-zinc-950 text-white grid place-items-center">
              <Sparkle className="h-4 w-4" />
            </div>
            <div>
              <p className="font-heading text-lg font-semibold tracking-tight leading-none">
                Seu CRM
              </p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                Gestão de Clientes
              </p>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">
            {isLogin ? "Entre na sua conta" : "Crie sua conta"}
          </h1>
          <p className="text-sm text-zinc-500 mb-10">
            {isLogin
              ? "Continue de onde parou e mantenha seus negócios em movimento."
              : "Comece a organizar clientes, pipeline e tarefas em minutos."}
          </p>

          <form onSubmit={onSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Nome
                </Label>
                <Input
                  id="name"
                  data-testid={AUTH.nameInput}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como devemos te chamar"
                  required
                  className="h-11 border-zinc-200 focus:border-zinc-950 focus-visible:ring-1 focus-visible:ring-zinc-950"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                data-testid={AUTH.emailInput}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
                required
                className="h-11 border-zinc-200 focus:border-zinc-950 focus-visible:ring-1 focus-visible:ring-zinc-950"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                data-testid={AUTH.passwordInput}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="h-11 border-zinc-200 focus:border-zinc-950 focus-visible:ring-1 focus-visible:ring-zinc-950"
              />
            </div>

            {error && (
              <p
                data-testid={AUTH.errorMsg}
                className="text-sm text-red-600 border border-red-100 bg-red-50 rounded-md px-3 py-2"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              data-testid={AUTH.submitBtn}
              disabled={loading}
              className="h-11 w-full bg-zinc-950 text-white hover:bg-zinc-800 transition-colors group"
            >
              {loading ? "Aguarde…" : isLogin ? "Entrar" : "Criar conta"}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </form>

          <p className="mt-8 text-sm text-zinc-500">
            {isLogin ? "Ainda não tem uma conta?" : "Já possui uma conta?"}{" "}
            <Link
              to={isLogin ? "/register" : "/login"}
              data-testid={AUTH.toggleLink}
              className="underline underline-offset-4 decoration-zinc-400 hover:text-zinc-950 transition-colors"
            >
              {isLogin ? "Cadastre-se" : "Entre agora"}
            </Link>
          </p>
        </div>
      </div>

      {/* Right: hero */}
      <div className="relative hidden lg:block overflow-hidden bg-zinc-950">
        <img
          src={HERO_IMG}
          alt="Arquitetura minimalista"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950/85 via-zinc-950/40 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.24em] text-white/70">
            <span className="h-px w-8 bg-white/60" />
            Versão 1.0 · Portfolio
          </div>
          <div className="max-w-md">
            <h2 className="font-heading text-3xl sm:text-4xl font-light leading-tight">
              Um CRM enxuto para quem prefere{" "}
              <span className="italic font-medium">precisão</span> a excesso.
            </h2>
            <p className="mt-6 text-sm text-white/70 leading-relaxed">
              Clientes, pipeline visual, tarefas e insights — em uma interface
              tão silenciosa quanto uma boa negociação.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

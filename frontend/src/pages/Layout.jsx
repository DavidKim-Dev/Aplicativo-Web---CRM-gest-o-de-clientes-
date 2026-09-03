import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { NAV, AUTH } from "@/constants/testIds";
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  CheckSquare,
  LogOut,
  Sparkle,
} from "lucide-react";

const LINKS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, tid: NAV.dashboard, end: true },
  { to: "/clientes", label: "Clientes", icon: Users, tid: NAV.clients, end: false },
  { to: "/pipeline", label: "Pipeline", icon: KanbanSquare, tid: NAV.pipeline, end: false },
  { to: "/tarefas", label: "Tarefas", icon: CheckSquare, tid: NAV.tasks, end: false },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-zinc-50">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 hidden md:flex flex-col bg-zinc-950 text-zinc-300 border-r border-zinc-900">
        <div className="px-6 py-8 flex items-center gap-2 border-b border-zinc-900/80">
          <div className="h-9 w-9 rounded-md bg-white text-zinc-950 grid place-items-center">
            <Sparkle className="h-4 w-4" />
          </div>
          <div>
            <p className="font-heading text-white text-lg font-semibold leading-none tracking-tight">
              Seu CRM
            </p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 mt-1">
              Gestão de Clientes
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              data-testid={l.tid}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-white text-zinc-950"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                }`
              }
            >
              <l.icon className="h-4 w-4" />
              <span>{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-5 border-t border-zinc-900/80">
          <div className="mb-3">
            <p className="text-xs text-zinc-500 uppercase tracking-[0.12em]">
              Logado como
            </p>
            <p className="text-sm text-white truncate">{user?.name || user?.email}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={onLogout}
            data-testid={AUTH.logoutBtn}
            className="w-full flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 border-b border-zinc-200 backdrop-blur-xl bg-white/70 flex items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <span className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
              Workspace
            </span>
            <span className="h-3 w-px bg-zinc-300" />
            <span className="text-sm font-medium text-zinc-950">
              {user?.name || "Seu CRM"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-xs text-zinc-500">Bem-vindo(a)</p>
              <p className="text-sm text-zinc-950 font-medium">{user?.name}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-zinc-950 text-white grid place-items-center text-sm font-medium">
              {(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

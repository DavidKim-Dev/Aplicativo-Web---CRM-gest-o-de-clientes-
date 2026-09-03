import { useEffect, useMemo, useState } from "react";
import { api, formatApiError } from "@/lib/api";
import { toast } from "sonner";
import { TASK } from "@/constants/testIds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Plus, Trash2, CalendarIcon, CheckCircle2, Circle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const PRIORITIES = [
  { v: "low", label: "Baixa" },
  { v: "medium", label: "Média" },
  { v: "high", label: "Alta" },
];

const empty = {
  title: "",
  description: "",
  priority: "medium",
  client_id: "",
  due_date: null, // Date
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [tab, setTab] = useState("pending");

  const load = async () => {
    try {
      const [t, c] = await Promise.all([api.get("/tasks"), api.get("/clients")]);
      setTasks(t.data);
      setClients(c.data);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        description: form.description,
        priority: form.priority,
        client_id: form.client_id || null,
        due_date: form.due_date ? form.due_date.toISOString() : null,
      };
      await api.post("/tasks", payload);
      setOpen(false);
      setForm(empty);
      toast.success("Tarefa criada");
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const toggle = async (t) => {
    const next = t.status === "done" ? "pending" : "done";
    setTasks((cur) => cur.map((x) => (x.id === t.id ? { ...x, status: next } : x)));
    try {
      await api.patch(`/tasks/${t.id}`, { status: next });
    } catch (e) {
      toast.error(formatApiError(e));
      load();
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const filtered = useMemo(
    () => tasks.filter((t) => (tab === "all" ? true : t.status === tab)),
    [tasks, tab]
  );

  return (
    <div data-testid={TASK.root} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Agenda
          </p>
          <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold tracking-tight">
            Tarefas & Follow-ups
          </h1>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid={TASK.newBtn}
              className="bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" /> Nova tarefa
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-tight">
                Nova tarefa
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Título
                </Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Descrição
                </Label>
                <Textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Prioridade
                  </Label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) => setForm({ ...form, priority: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p.v} value={p.v}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Cliente
                  </Label>
                  <Select
                    value={form.client_id || "none"}
                    onValueChange={(v) =>
                      setForm({ ...form, client_id: v === "none" ? "" : v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Opcional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">— Sem cliente —</SelectItem>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Vencimento
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-start font-normal"
                      >
                        <CalendarIcon className="h-4 w-4 mr-2 text-zinc-500" />
                        {form.due_date
                          ? format(form.due_date, "dd MMM yyyy", { locale: ptBR })
                          : "Selecionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="p-0">
                      <Calendar
                        mode="single"
                        selected={form.due_date}
                        onSelect={(d) => setForm({ ...form, due_date: d })}
                        locale={ptBR}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  data-testid={TASK.saveBtn}
                  className="bg-zinc-950 text-white hover:bg-zinc-800"
                >
                  Criar tarefa
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <div className="inline-flex border border-zinc-200 rounded-lg p-1 bg-white">
        {[
          { v: "pending", label: "Pendentes" },
          { v: "done", label: "Concluídas" },
          { v: "all", label: "Todas" },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v)}
            className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
              tab === t.v
                ? "bg-zinc-950 text-white"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-zinc-200 rounded-lg divide-y divide-zinc-100">
        {filtered.length === 0 && (
          <p className="text-sm text-zinc-500 text-center py-14">
            Nada por aqui. Crie sua primeira tarefa acima.
          </p>
        )}
        {filtered.map((t) => (
          <div
            key={t.id}
            data-testid={TASK.row(t.id)}
            className="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50/70 transition-colors"
          >
            <button
              onClick={() => toggle(t)}
              data-testid={TASK.toggle(t.id)}
              className="shrink-0"
            >
              {t.status === "done" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Circle className="h-5 w-5 text-zinc-300 hover:text-zinc-500 transition-colors" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-medium ${
                  t.status === "done"
                    ? "line-through text-zinc-400"
                    : "text-zinc-950"
                }`}
              >
                {t.title}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {t.client_name || "Sem cliente"}{" "}
                {t.due_date && (
                  <>
                    ·{" "}
                    {new Date(t.due_date).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </>
                )}
              </p>
            </div>
            <span
              className={`text-[10px] uppercase tracking-[0.14em] px-2 py-1 rounded-full border ${
                t.priority === "high"
                  ? "border-red-200 text-red-600 bg-red-50"
                  : t.priority === "low"
                  ? "border-zinc-200 text-zinc-500"
                  : "border-amber-200 text-amber-700 bg-amber-50"
              }`}
            >
              {PRIORITIES.find((p) => p.v === t.priority)?.label || t.priority}
            </span>
            <button
              onClick={() => remove(t.id)}
              data-testid={TASK.delete(t.id)}
              className="p-2 rounded-md hover:bg-red-50 transition-colors"
              title="Excluir"
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

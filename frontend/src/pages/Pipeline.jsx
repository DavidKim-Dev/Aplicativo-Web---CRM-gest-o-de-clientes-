import { useEffect, useState } from "react";
import { api, formatApiError, formatCurrencyBRL } from "@/lib/api";
import { toast } from "sonner";
import { DEAL } from "@/constants/testIds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, Trash2, GripVertical } from "lucide-react";

const STAGES = [
  { v: "lead", label: "Lead", color: "border-l-zinc-400" },
  { v: "qualified", label: "Qualificado", color: "border-l-blue-500" },
  { v: "proposal", label: "Proposta", color: "border-l-indigo-500" },
  { v: "negotiation", label: "Negociação", color: "border-l-amber-500" },
  { v: "won", label: "Ganhos", color: "border-l-emerald-500" },
  { v: "lost", label: "Perdidos", color: "border-l-red-500" },
];

const empty = {
  title: "",
  client_id: "",
  value: 0,
  stage: "lead",
  probability: 20,
  expected_close: "",
};

export default function Pipeline() {
  const [deals, setDeals] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [dragging, setDragging] = useState(null);

  const load = async () => {
    try {
      const [d, c] = await Promise.all([api.get("/deals"), api.get("/clients")]);
      setDeals(d.data);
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
        ...form,
        value: parseFloat(form.value) || 0,
        probability: parseInt(form.probability, 10) || 0,
      };
      await api.post("/deals", payload);
      setOpen(false);
      setForm(empty);
      toast.success("Negócio criado");
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const removeDeal = async (id) => {
    try {
      await api.delete(`/deals/${id}`);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  const onDrop = async (stage) => {
    if (!dragging) return;
    const d = deals.find((x) => x.id === dragging);
    if (!d || d.stage === stage) {
      setDragging(null);
      return;
    }
    // optimistic
    setDeals((cur) =>
      cur.map((x) => (x.id === dragging ? { ...x, stage } : x))
    );
    setDragging(null);
    try {
      await api.patch(`/deals/${d.id}/stage`, { stage });
    } catch (e) {
      toast.error(formatApiError(e));
      load();
    }
  };

  return (
    <div data-testid={DEAL.root} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Fluxo
          </p>
          <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold tracking-tight">
            Pipeline de Vendas
          </h1>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid={DEAL.newBtn}
              className="bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" /> Novo negócio
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-tight">
                Novo negócio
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      <SelectValue placeholder="Selecione" />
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
                    Estágio
                  </Label>
                  <Select
                    value={form.stage}
                    onValueChange={(v) => setForm({ ...form, stage: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((s) => (
                        <SelectItem key={s.v} value={s.v}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Valor (BRL)
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Probabilidade (%)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={form.probability}
                    onChange={(e) =>
                      setForm({ ...form, probability: e.target.value })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  data-testid={DEAL.saveBtn}
                  className="bg-zinc-950 text-white hover:bg-zinc-800"
                >
                  Criar negócio
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((s) => {
          const list = deals.filter((d) => d.stage === s.v);
          const total = list.reduce(
            (sum, d) => sum + (parseFloat(d.value) || 0),
            0
          );
          return (
            <div
              key={s.v}
              data-testid={DEAL.column(s.v)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(s.v)}
              className="w-80 shrink-0 bg-white border border-zinc-200 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                    {s.label}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {list.length} · {formatCurrencyBRL(total)}
                  </p>
                </div>
                <div className={`w-1.5 h-6 rounded-full ${s.color.replace("border-l-", "bg-")}`} />
              </div>

              <div className="space-y-3 min-h-[80px]">
                {list.map((d) => (
                  <div
                    key={d.id}
                    data-testid={DEAL.card(d.id)}
                    draggable
                    onDragStart={() => setDragging(d.id)}
                    className={`group bg-white border border-zinc-200 border-l-4 ${s.color} rounded-md p-3 cursor-grab active:cursor-grabbing hover:border-zinc-300 transition-colors`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-950 truncate">
                          {d.title}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {d.client_name || "Sem cliente"}
                        </p>
                      </div>
                      <GripVertical className="h-4 w-4 text-zinc-300 shrink-0" />
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-heading font-medium text-zinc-950">
                        {formatCurrencyBRL(d.value)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                          {d.probability}%
                        </span>
                        <button
                          onClick={() => removeDeal(d.id)}
                          className="p-1 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {list.length === 0 && (
                  <p className="text-xs text-zinc-400 text-center py-8 border border-dashed border-zinc-200 rounded-md">
                    Arraste um negócio aqui
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { toast } from "sonner";
import { CLI } from "@/constants/testIds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Pencil, Trash2, Plus, Search, ArrowRight } from "lucide-react";

const STATUSES = [
  { v: "active", label: "Ativo" },
  { v: "lead", label: "Lead" },
  { v: "inactive", label: "Inativo" },
];

const empty = {
  name: "",
  email: "",
  phone: "",
  company: "",
  role: "",
  status: "active",
  notes: "",
  tags: [],
};

export default function Clients() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (status !== "all") params.status = status;
      const { data } = await api.get("/clients", { params });
      setItems(data);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const startCreate = () => {
    setEditingId(null);
    setForm(empty);
    setOpen(true);
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || "",
      company: c.company || "",
      role: c.role || "",
      status: c.status || "active",
      notes: c.notes || "",
      tags: c.tags || [],
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/clients/${editingId}`, form);
        toast.success("Cliente atualizado");
      } else {
        await api.post("/clients", form);
        toast.success("Cliente criado");
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Excluir cliente e todo o histórico?")) return;
    try {
      await api.delete(`/clients/${id}`);
      toast.success("Cliente removido");
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  return (
    <div data-testid={CLI.root} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Base
          </p>
          <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold tracking-tight">
            Clientes
          </h1>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={startCreate}
              data-testid={CLI.newBtn}
              className="bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" /> Novo cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-tight">
                {editingId ? "Editar cliente" : "Novo cliente"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Nome
                  </Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Empresa
                  </Label>
                  <Input
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Email
                  </Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Telefone
                  </Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Cargo
                  </Label>
                  <Input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                    Status
                  </Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => setForm({ ...form, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s.v} value={s.v}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Observações
                </Label>
                <Textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button
                  type="submit"
                  data-testid={CLI.saveBtn}
                  className="bg-zinc-950 text-white hover:bg-zinc-800"
                >
                  {editingId ? "Salvar alterações" : "Criar cliente"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <Input
            data-testid={CLI.searchInput}
            placeholder="Buscar por nome, email ou empresa"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 bg-white"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-11 w-full sm:w-48 bg-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s.v} value={s.v}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50 hover:bg-zinc-50">
              <TableHead className="text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Nome
              </TableHead>
              <TableHead className="text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Empresa
              </TableHead>
              <TableHead className="text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Email
              </TableHead>
              <TableHead className="text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Status
              </TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-14 text-zinc-500">
                  Nenhum cliente ainda. Crie o primeiro para começar.
                </TableCell>
              </TableRow>
            )}
            {items.map((c) => (
              <TableRow
                key={c.id}
                data-testid={CLI.row(c.id)}
                className="hover:bg-zinc-50/70"
              >
                <TableCell className="font-medium text-zinc-950">
                  {c.name}
                </TableCell>
                <TableCell className="text-zinc-600">{c.company || "—"}</TableCell>
                <TableCell className="text-zinc-600">{c.email || "—"}</TableCell>
                <TableCell>
                  <span
                    className={`text-[10px] uppercase tracking-[0.14em] px-2 py-1 rounded-full border ${
                      c.status === "active"
                        ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                        : c.status === "lead"
                        ? "border-blue-200 text-blue-700 bg-blue-50"
                        : "border-zinc-200 text-zinc-500"
                    }`}
                  >
                    {STATUSES.find((s) => s.v === c.status)?.label || c.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      to={`/clientes/${c.id}`}
                      data-testid={CLI.detailBtn(c.id)}
                      className="p-2 rounded-md hover:bg-zinc-100 transition-colors"
                      title="Detalhes"
                    >
                      <ArrowRight className="h-4 w-4 text-zinc-600" />
                    </Link>
                    <button
                      onClick={() => startEdit(c)}
                      data-testid={CLI.editBtn(c.id)}
                      className="p-2 rounded-md hover:bg-zinc-100 transition-colors"
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4 text-zinc-600" />
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      data-testid={CLI.deleteBtn(c.id)}
                      className="p-2 rounded-md hover:bg-red-50 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useListBatches, useListPrograms, useCreateBatch, useUpdateBatch, useDeleteBatch, getListBatchesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, Users } from "lucide-react";

const batchSchema = z.object({
  program_id: z.coerce.number().min(1, "Pilih program"),
  batch_name: z.string().min(1, "Nama batch wajib diisi"),
  start_date: z.string().min(1, "Tanggal mulai wajib diisi"),
  end_date: z.string().min(1, "Tanggal selesai wajib diisi"),
  quota: z.coerce.number().min(1, "Kuota minimal 1"),
  status: z.string().min(1, "Status wajib diisi"),
});

export function Batches() {
  const { data: batches = [], isLoading } = useListBatches();
  const { data: programs = [] } = useListPrograms();
  const createMutation = useCreateBatch();
  const updateMutation = useUpdateBatch();
  const deleteMutation = useDeleteBatch();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof batchSchema>>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      program_id: 0, batch_name: "", start_date: "", end_date: "", quota: 20, status: "open"
    }
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ program_id: 0, batch_name: "", start_date: "", end_date: "", quota: 20, status: "open" });
    setIsOpen(true);
  };

  const handleOpenEdit = (batch: any) => {
    setEditingId(batch.id);
    form.reset({
      program_id: batch.program_id,
      batch_name: batch.batch_name,
      start_date: batch.start_date.split('T')[0],
      end_date: batch.end_date.split('T')[0],
      quota: batch.quota,
      status: batch.status,
    });
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Yakin ingin menghapus batch ini?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBatchesQueryKey() });
          toast({ title: "Batch berhasil dihapus" });
        }
      });
    }
  };

  const onSubmit = (values: z.infer<typeof batchSchema>) => {
    if (editingId) {
      updateMutation.mutate(
        { id: editingId, data: values },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBatchesQueryKey() });
            toast({ title: "Batch berhasil diperbarui" });
            setIsOpen(false);
          }
        }
      );
    } else {
      createMutation.mutate(
        { data: values },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBatchesQueryKey() });
            toast({ title: "Batch berhasil ditambahkan" });
            setIsOpen(false);
          }
        }
      );
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "open": return <Badge className="bg-green-500">Buka</Badge>;
      case "full": return <Badge className="bg-amber-500">Penuh</Badge>;
      case "closed": return <Badge className="bg-slate-500">Tutup</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Jadwal & Batch</h1>
          <p className="text-muted-foreground">Kelola jadwal pelaksanaan untuk setiap program.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate}><Plus className="w-4 h-4 mr-2" /> Tambah Batch</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Batch" : "Tambah Batch"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="program_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program</FormLabel>
                    <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value ? field.value.toString() : ""}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Pilih Program" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {programs.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="batch_name" render={({ field }) => (
                  <FormItem><FormLabel>Nama Batch</FormLabel><FormControl><Input placeholder="Cth: Batch 1 - Januari" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="start_date" render={({ field }) => (
                    <FormItem><FormLabel>Tanggal Mulai</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="end_date" render={({ field }) => (
                    <FormItem><FormLabel>Tanggal Selesai</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="quota" render={({ field }) => (
                    <FormItem><FormLabel>Kuota</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="open">Buka</SelectItem>
                          <SelectItem value="full">Penuh</SelectItem>
                          <SelectItem value="closed">Tutup</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    Simpan
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Program & Batch</TableHead>
              <TableHead>Periode</TableHead>
              <TableHead>Kuota</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Belum ada data batch</TableCell></TableRow>
            ) : batches.map((b) => (
              <TableRow key={b.id}>
                <TableCell>
                  <div className="font-medium">{b.batch_name}</div>
                  <div className="text-sm text-muted-foreground">{b.program?.name}</div>
                </TableCell>
                <TableCell className="text-sm">
                  {format(new Date(b.start_date), "dd MMM yyyy")} - {format(new Date(b.end_date), "dd MMM yyyy")}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{b.enrolled || 0} / {b.quota}</span>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(b.status)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(b)}><Edit2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(b.id)}><Trash2 className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useListRegistrations, useApproveRegistration, useRejectRegistration, getListRegistrationsQueryKey, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, XCircle, FileImage, CreditCard } from "lucide-react";

export function Payments() {
  const { data: registrations = [], isLoading } = useListRegistrations({ status: "pending" });
  const approveMutation = useApproveRegistration();
  const rejectMutation = useRejectRegistration();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedReg = registrations.find(r => r.id === selectedId);

  const handleApprove = (id: number) => {
    approveMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Pembayaran disetujui", description: "Nomor peserta telah di-generate." });
        queryClient.invalidateQueries({ queryKey: getListRegistrationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        if (selectedId === id) setSelectedId(null);
      }
    });
  };

  const handleReject = (id: number) => {
    if(confirm("Tolak pembayaran ini?")) {
      rejectMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Pembayaran ditolak" });
          queryClient.invalidateQueries({ queryKey: getListRegistrationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          if (selectedId === id) setSelectedId(null);
        }
      });
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Verifikasi Pembayaran</h1>
        <p className="text-muted-foreground">Tinjau dan verifikasi bukti transfer pendaftar baru.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="lg:col-span-2 border rounded-md bg-white flex flex-col h-full">
          <div className="overflow-auto flex-1">
            <Table>
              <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  <TableHead>Tgl Daftar</TableHead>
                  <TableHead>Siswa / Wali</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground">Tidak ada pembayaran menunggu verifikasi</TableCell></TableRow>
                ) : registrations.map((r) => (
                  <TableRow 
                    key={r.id} 
                    className={`cursor-pointer transition-colors ${selectedId === r.id ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-slate-50'}`}
                    onClick={() => setSelectedId(r.id)}
                  >
                    <TableCell className="text-sm">{format(new Date(r.created_at), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{r.student_name}</div>
                      <div className="text-xs text-muted-foreground">{r.phone}</div>
                    </TableCell>
                    <TableCell className="text-sm font-medium">{r.program?.name}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        Menunggu
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="lg:col-span-1">
          {selectedReg ? (
            <Card className="h-full flex flex-col sticky top-24 border-primary/20 shadow-md">
              <div className="p-4 border-b bg-slate-50 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-lg">Detail Transfer</h3>
              </div>
              <CardContent className="flex-1 overflow-auto p-4 space-y-6">
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Informasi Pendaftar</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-slate-500">Nama Siswa</span><span className="font-medium">{selectedReg.student_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Orang Tua</span><span>{selectedReg.father_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Program</span><span className="font-semibold text-primary">{selectedReg.program?.name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Tagihan</span><span className="font-bold text-lg">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(selectedReg.program?.price || 0)}</span></div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Bukti Pembayaran</h4>
                  {selectedReg.payment_proof ? (
                    <div className="border rounded-lg overflow-hidden bg-slate-100">
                      {selectedReg.payment_proof.endsWith('.pdf') ? (
                        <div className="p-8 text-center flex flex-col items-center">
                          <FileImage className="w-12 h-12 text-slate-400 mb-2" />
                          <a href={selectedReg.payment_proof} target="_blank" rel="noreferrer" className="text-primary text-sm font-medium hover:underline">
                            Buka dokumen PDF
                          </a>
                        </div>
                      ) : (
                        <a href={selectedReg.payment_proof} target="_blank" rel="noreferrer" className="block p-2">
                          <img src={selectedReg.payment_proof} alt="Bukti Transfer" className="w-full h-auto object-contain max-h-[300px] mx-auto rounded" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center border border-dashed rounded-lg text-muted-foreground text-sm">
                      Pendaftar belum mengunggah bukti pembayaran
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <Button 
                    className="flex-1 bg-green-600 hover:bg-green-700" 
                    onClick={() => handleApprove(selectedReg.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                  >
                    {approveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Setujui
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                    onClick={() => handleReject(selectedReg.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                  >
                    {rejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                    Tolak
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center bg-slate-50 border-dashed border-2 min-h-[400px]">
              <div className="text-center text-muted-foreground p-6">
                <CreditCard className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>Pilih baris pembayaran di tabel untuk melihat detail dan melakukan verifikasi.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

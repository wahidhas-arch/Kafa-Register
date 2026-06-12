import { useState } from "react";
import { useListRegistrations } from "@workspace/api-client-react";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Download, Search, Eye } from "lucide-react";

export function Registrations() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedReg, setSelectedReg] = useState<any>(null);

  const { data: registrations = [], isLoading } = useListRegistrations({
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  const exportToExcel = () => {
    const data = registrations.map(r => ({
      "No. Pendaftaran": r.participant_number || "-",
      "Tanggal Daftar": format(new Date(r.created_at), "dd/MM/yyyy HH:mm"),
      "Nama Siswa": r.student_name,
      "Jenis Kelamin": r.gender,
      "Asal Sekolah": r.school,
      "Program": r.program?.name || "-",
      "Batch": r.batch?.batch_name || "-",
      "Nama Orang Tua": `${r.father_name} / ${r.mother_name}`,
      "No. WhatsApp": r.phone,
      "Email": r.email,
      "Status Pembayaran": r.payment_status
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pendaftar");
    XLSX.writeFile(wb, `Data_Pendaftar_KAFA_${format(new Date(), "ddMMyyyy")}.xlsx`);
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "approved": return <Badge className="bg-green-500 hover:bg-green-600">Selesai</Badge>;
      case "pending": return <Badge className="bg-amber-500 hover:bg-amber-600">Menunggu</Badge>;
      case "rejected": return <Badge className="bg-red-500 hover:bg-red-600">Ditolak</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Data Pendaftar</h1>
          <p className="text-muted-foreground">Kelola semua data peserta didik yang mendaftar.</p>
        </div>
        <Button onClick={exportToExcel} variant="outline" className="bg-white">
          <Download className="w-4 h-4 mr-2" /> Export Excel
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 border rounded-md">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, no. pendaftaran, atau telepon..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="pending">Menunggu Verifikasi</SelectItem>
            <SelectItem value="approved">Selesai</SelectItem>
            <SelectItem value="rejected">Ditolak</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-md bg-white overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Reg / Tgl</TableHead>
              <TableHead>Siswa</TableHead>
              <TableHead>Program</TableHead>
              <TableHead>Kontak Wali</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
            ) : registrations.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Tidak ada data pendaftar</TableCell></TableRow>
            ) : registrations.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="font-medium">{r.participant_number || "-"}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(r.created_at), "dd MMM yyyy")}</div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{r.student_name}</div>
                  <div className="text-xs text-muted-foreground">{r.school} - Kls {r.grade}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm font-medium">{r.program?.name}</div>
                  <div className="text-xs text-muted-foreground">{r.batch?.batch_name}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{r.phone}</div>
                  <div className="text-xs text-muted-foreground">{r.father_name}</div>
                </TableCell>
                <TableCell>{getStatusBadge(r.payment_status)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedReg(r)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedReg} onOpenChange={(open) => !open && setSelectedReg(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Pendaftaran</DialogTitle>
          </DialogHeader>
          {selectedReg && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">Data Siswa</h4>
                  <div className="grid gap-2 text-sm border rounded-lg p-4 bg-slate-50">
                    <div className="flex justify-between"><span className="text-slate-500">Nama</span> <span className="font-medium">{selectedReg.student_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Gender</span> <span>{selectedReg.gender}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">TTL</span> <span>{selectedReg.birth_place}, {format(new Date(selectedReg.birth_date), "dd MMM yyyy")}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Sekolah</span> <span>{selectedReg.school} (Kls {selectedReg.grade})</span></div>
                    {selectedReg.hobby && <div className="flex justify-between"><span className="text-slate-500">Hobi</span> <span>{selectedReg.hobby}</span></div>}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">Data Orang Tua</h4>
                  <div className="grid gap-2 text-sm border rounded-lg p-4 bg-slate-50">
                    <div className="flex justify-between"><span className="text-slate-500">Ayah</span> <span>{selectedReg.father_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Ibu</span> <span>{selectedReg.mother_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">WhatsApp</span> <span>{selectedReg.phone}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Email</span> <span>{selectedReg.email}</span></div>
                    <div className="pt-2 mt-2 border-t text-slate-600">{selectedReg.address}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">Informasi Program</h4>
                  <div className="grid gap-2 text-sm border rounded-lg p-4 bg-primary/5 border-primary/20">
                    <div className="flex justify-between"><span className="text-slate-500">Program</span> <span className="font-semibold text-primary">{selectedReg.program?.name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Batch</span> <span className="font-medium">{selectedReg.batch?.batch_name}</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-500">Status</span> {getStatusBadge(selectedReg.payment_status)}</div>
                    {selectedReg.participant_number && (
                      <div className="flex justify-between items-center pt-2 mt-2 border-t border-primary/20">
                        <span className="text-slate-500">Nomor Peserta</span>
                        <span className="font-bold tracking-wider text-primary">{selectedReg.participant_number}</span>
                      </div>
                    )}
                  </div>
                </div>

                {selectedReg.payment_proof && (
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-2">Bukti Pembayaran</h4>
                    <div className="border rounded-lg overflow-hidden flex items-center justify-center bg-slate-100 h-48">
                      {selectedReg.payment_proof.endsWith('.pdf') ? (
                        <a href={selectedReg.payment_proof} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-2">
                          <Eye className="w-4 h-4" /> Lihat PDF
                        </a>
                      ) : (
                        <a href={selectedReg.payment_proof} target="_blank" rel="noreferrer">
                          <img src={selectedReg.payment_proof} alt="Bukti transfer" className="object-contain w-full h-full max-h-48" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

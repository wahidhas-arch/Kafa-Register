import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function SuccessPage() {
  const { toast } = useToast();

  const handleCopy = () => {
    // In a real app, we would copy the actual ID
    navigator.clipboard.writeText("KAFA-REG-001");
    toast({
      title: "Berhasil disalin",
      description: "Nomor pendaftaran telah disalin ke clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white rounded-2xl shadow-sm border p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pendaftaran Berhasil!</h1>
            <p className="text-slate-500">
              Terima kasih telah mendaftar. Data dan bukti pembayaran Anda telah kami terima dan sedang dalam proses verifikasi.
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col items-center justify-center space-y-2">
            <span className="text-sm font-medium text-slate-500">Nomor Pendaftaran</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-wider text-slate-900">KAFA-REG-001</span>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600" onClick={handleCopy}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="text-sm text-slate-500 bg-blue-50 text-blue-800 p-4 rounded-lg">
            Kami akan menghubungi Anda melalui WhatsApp setelah pembayaran diverifikasi. Estimasi waktu 1x24 jam kerja.
          </div>

          <div className="pt-4">
            <Link href="/">
              <Button className="w-full h-12 text-base">
                Kembali ke Beranda <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

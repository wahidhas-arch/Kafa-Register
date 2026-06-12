import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useListPrograms, 
  useListBatches, 
  useGetSettings, 
  useCreateRegistration,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ChevronRight, ChevronLeft, Upload, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

const CATEGORIES = ["Holiday Program", "Kelas Reguler", "Private Class"];

const step1Schema = z.object({
  category: z.string().min(1, "Pilih kategori program"),
  program_id: z.coerce.number().min(1, "Pilih program"),
  batch_id: z.coerce.number().min(1, "Pilih batch jadwal"),
});

const step2Schema = z.object({
  student_name: z.string().min(1, "Nama lengkap wajib diisi"),
  gender: z.string().min(1, "Pilih jenis kelamin"),
  birth_place: z.string().min(1, "Tempat lahir wajib diisi"),
  birth_date: z.string().min(1, "Tanggal lahir wajib diisi"),
  school: z.string().min(1, "Asal sekolah wajib diisi"),
  grade: z.string().min(1, "Kelas wajib diisi"),
  hobby: z.string().optional(),
  dream: z.string().optional(),
});

const step3Schema = z.object({
  father_name: z.string().min(1, "Nama ayah wajib diisi"),
  mother_name: z.string().min(1, "Nama ibu wajib diisi"),
  phone: z.string().min(10, "Nomor WhatsApp tidak valid"),
  email: z.string().email("Format email tidak valid"),
  address: z.string().min(10, "Alamat lengkap wajib diisi"),
});

const step4Schema = z.object({
  payment_proof: z.any().refine((files) => files?.length === 1, "Bukti pembayaran wajib diunggah"),
});

export function RegistrationPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Queries
  const { data: programs = [] } = useListPrograms({ active_only: "true" });
  const { data: settings } = useGetSettings();
  const createRegistration = useCreateRegistration();

  // Forms for each step
  const form1 = useForm<z.infer<typeof step1Schema>>({
    resolver: zodResolver(step1Schema),
    defaultValues: { category: "", program_id: 0, batch_id: 0 },
  });

  const form2 = useForm<z.infer<typeof step2Schema>>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      student_name: "", gender: "", birth_place: "", birth_date: "",
      school: "", grade: "", hobby: "", dream: "",
    },
  });

  const form3 = useForm<z.infer<typeof step3Schema>>({
    resolver: zodResolver(step3Schema),
    defaultValues: { father_name: "", mother_name: "", phone: "", email: "", address: "" },
  });

  const form4 = useForm<z.infer<typeof step4Schema>>({
    resolver: zodResolver(step4Schema),
  });

  // Watch values for dependent fields
  const selectedCategory = form1.watch("category");
  const selectedProgramId = form1.watch("program_id");
  const selectedProgram = programs.find(p => p.id === selectedProgramId);

  const { data: batches = [] } = useListBatches(
    { program_id: selectedProgramId.toString() },
    { query: { enabled: selectedProgramId > 0 } }
  );

  const filteredPrograms = programs.filter(p => p.category === selectedCategory);
  const availableBatches = batches.filter(b => b.status === "open");

  const onNextStep1 = form1.handleSubmit(() => setStep(2));
  const onNextStep2 = form2.handleSubmit(() => setStep(3));
  const onNextStep3 = form3.handleSubmit(() => setStep(4));

  const onSubmitFinal = form4.handleSubmit(async (data) => {
    setIsSubmitting(true);
    try {
      const allData = {
        ...form1.getValues(),
        ...form2.getValues(),
        ...form3.getValues(),
      };

      const registration = await createRegistration.mutateAsync({
        data: {
          program_id: allData.program_id,
          batch_id: allData.batch_id,
          student_name: allData.student_name,
          gender: allData.gender,
          birth_place: allData.birth_place,
          birth_date: allData.birth_date,
          school: allData.school,
          grade: allData.grade,
          hobby: allData.hobby,
          dream: allData.dream,
          father_name: allData.father_name,
          mother_name: allData.mother_name,
          phone: allData.phone,
          email: allData.email,
          address: allData.address,
        }
      });

      // Upload payment proof via server (server uses service role key)
      const file = data.payment_proof[0] as File;
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch(`/api/registrations/${registration.id}/payment-proof/upload`, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => ({}));
        throw new Error(err.error ?? "Gagal mengunggah bukti pembayaran");
      }

      setLocation("/sukses");
    } catch (error) {
      console.error(error);
      toast({ title: "Pendaftaran Gagal", description: "Terjadi kesalahan saat memproses pendaftaran. Silakan coba lagi.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-primary">Pendaftaran Peserta Didik</h1>
          <p className="text-muted-foreground mt-2">Lengkapi data di bawah ini untuk bergabung dengan KAFA</p>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-between items-center mb-8 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 z-0 rounded-full">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500" 
              style={{ width: `\${((step - 1) / 3) * 100}%` }}
            />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-colors duration-300 \${
                step >= i ? "bg-primary text-white shadow-md" : "bg-white text-slate-400 border-2 border-slate-200"
              }`}
            >
              {step > i ? <CheckCircle2 className="w-6 h-6" /> : i}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
          {step === 1 && (
            <Form {...form1}>
              <form onSubmit={onNextStep1} className="space-y-6 animate-in slide-in-from-right-4">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Pilih Program</h2>
                  <FormField control={form1.control} name="category" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategori Program</FormLabel>
                      <Select onValueChange={(val) => { field.onChange(val); form1.setValue("program_id", 0); form1.setValue("batch_id", 0); }} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Pilih Kategori" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  {selectedCategory && (
                    <FormField control={form1.control} name="program_id" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program</FormLabel>
                        <Select onValueChange={(val) => { field.onChange(Number(val)); form1.setValue("batch_id", 0); }} value={field.value ? field.value.toString() : ""}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Pilih Program" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {filteredPrograms.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  )}

                  {selectedProgram && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <h3 className="font-semibold text-blue-900">{selectedProgram.name}</h3>
                      <p className="text-sm text-blue-800 mt-1">{selectedProgram.description}</p>
                      <div className="mt-2 text-blue-900 font-bold">
                        {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(selectedProgram.price)}
                      </div>
                    </div>
                  )}

                  {selectedProgramId > 0 && (
                    <FormField control={form1.control} name="batch_id" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Jadwal (Batch)</FormLabel>
                        <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value ? field.value.toString() : ""}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Pilih Jadwal" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableBatches.map(b => (
                              <SelectItem key={b.id} value={b.id.toString()}>
                                {b.batch_name} ({format(new Date(b.start_date), "dd MMM")} - {format(new Date(b.end_date), "dd MMM")})
                              </SelectItem>
                            ))}
                            {availableBatches.length === 0 && <SelectItem value="0" disabled>Tidak ada jadwal tersedia</SelectItem>}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  )}
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" size="lg" className="w-full sm:w-auto">Lanjut <ChevronRight className="ml-2 w-4 h-4" /></Button>
                </div>
              </form>
            </Form>
          )}

          {step === 2 && (
            <Form {...form2}>
              <form onSubmit={onNextStep2} className="space-y-6 animate-in slide-in-from-right-4">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Data Calon Siswa</h2>
                  <FormField control={form2.control} name="student_name" render={({ field }) => (
                    <FormItem><FormLabel>Nama Lengkap</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form2.control} name="gender" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jenis Kelamin</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                          <SelectItem value="Perempuan">Perempuan</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form2.control} name="birth_place" render={({ field }) => (
                      <FormItem><FormLabel>Tempat Lahir</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form2.control} name="birth_date" render={({ field }) => (
                      <FormItem><FormLabel>Tanggal Lahir</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form2.control} name="school" render={({ field }) => (
                      <FormItem><FormLabel>Asal Sekolah</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form2.control} name="grade" render={({ field }) => (
                      <FormItem><FormLabel>Kelas</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form2.control} name="hobby" render={({ field }) => (
                      <FormItem><FormLabel>Hobi</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form2.control} name="dream" render={({ field }) => (
                      <FormItem><FormLabel>Cita-cita</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>
                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}><ChevronLeft className="mr-2 w-4 h-4" /> Kembali</Button>
                  <Button type="submit">Lanjut <ChevronRight className="ml-2 w-4 h-4" /></Button>
                </div>
              </form>
            </Form>
          )}

          {step === 3 && (
            <Form {...form3}>
              <form onSubmit={onNextStep3} className="space-y-6 animate-in slide-in-from-right-4">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Data Orang Tua / Wali</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form3.control} name="father_name" render={({ field }) => (
                      <FormItem><FormLabel>Nama Ayah</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form3.control} name="mother_name" render={({ field }) => (
                      <FormItem><FormLabel>Nama Ibu</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form3.control} name="phone" render={({ field }) => (
                      <FormItem><FormLabel>Nomor WhatsApp</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form3.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form3.control} name="address" render={({ field }) => (
                    <FormItem><FormLabel>Alamat Lengkap</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}><ChevronLeft className="mr-2 w-4 h-4" /> Kembali</Button>
                  <Button type="submit">Lanjut <ChevronRight className="ml-2 w-4 h-4" /></Button>
                </div>
              </form>
            </Form>
          )}

          {step === 4 && (
            <Form {...form4}>
              <form onSubmit={onSubmitFinal} className="space-y-6 animate-in slide-in-from-right-4">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">Pembayaran</h2>
                  
                  {settings && (
                    <Card className="bg-slate-50 border-slate-200">
                      <CardHeader>
                        <CardTitle className="text-lg">Instruksi Pembayaran</CardTitle>
                        <CardDescription>Silakan transfer sesuai nominal program ke rekening berikut:</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-muted-foreground">Total Tagihan</span>
                          <span className="font-bold text-lg">
                            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(selectedProgram?.price || 0)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Bank</p>
                            <p className="font-semibold">{settings.bank_name}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Nomor Rekening</p>
                            <p className="font-semibold">{settings.account_number}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-muted-foreground">Atas Nama</p>
                            <p className="font-semibold">{settings.account_holder}</p>
                          </div>
                        </div>
                        {settings.qris_image && (
                          <div className="mt-4 pt-4 border-t text-center">
                            <p className="text-sm text-muted-foreground mb-2">Atau scan QRIS berikut:</p>
                            <img src={settings.qris_image} alt="QRIS" className="w-48 h-48 object-contain mx-auto border rounded-lg p-2 bg-white" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <FormField control={form4.control} name="payment_proof" render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Upload Bukti Pembayaran</FormLabel>
                      <FormControl>
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors">
                          <Input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.pdf"
                            className="hidden"
                            id="payment-upload"
                            onChange={(e) => onChange(e.target.files)}
                            {...rest}
                          />
                          <label htmlFor="payment-upload" className="cursor-pointer flex flex-col items-center">
                            <Upload className="w-8 h-8 text-slate-400 mb-2" />
                            <span className="text-sm font-medium text-primary">Pilih file bukti pembayaran</span>
                            <span className="text-xs text-muted-foreground mt-1">Format JPG, PNG, atau PDF (Max 2MB)</span>
                            {value && value.length > 0 && (
                              <span className="mt-3 text-sm font-semibold text-green-600">
                                File terpilih: {value[0].name}
                              </span>
                            )}
                          </label>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setStep(3)} disabled={isSubmitting}><ChevronLeft className="mr-2 w-4 h-4" /> Kembali</Button>
                  <Button type="submit" disabled={isSubmitting} size="lg">
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memproses...</> : "Selesaikan Pendaftaran"}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}

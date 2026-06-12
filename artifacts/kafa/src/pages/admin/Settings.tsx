import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";

const settingsSchema = z.object({
  bank_name: z.string().optional(),
  account_number: z.string().optional(),
  account_holder: z.string().optional(),
  whatsapp_group: z.string().url().optional().or(z.literal("")),
  location: z.string().optional(),
  email_template: z.string().optional(),
  whatsapp_template: z.string().optional(),
});

export function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [uploadingQRIS, setUploadingQRIS] = useState(false);
  const [qrisUrl, setQrisUrl] = useState<string | null>(null);

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      bank_name: "",
      account_number: "",
      account_holder: "",
      whatsapp_group: "",
      location: "",
      email_template: "",
      whatsapp_template: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        bank_name: settings.bank_name || "",
        account_number: settings.account_number || "",
        account_holder: settings.account_holder || "",
        whatsapp_group: settings.whatsapp_group || "",
        location: settings.location || "",
        email_template: settings.email_template || "",
        whatsapp_template: settings.whatsapp_template || "",
      });
      setQrisUrl(settings.qris_image || null);
    }
  }, [settings, form]);

  const onSubmit = (values: z.infer<typeof settingsSchema>) => {
    updateMutation.mutate(
      { data: { ...values, qris_image: qrisUrl || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Pengaturan disimpan" });
        },
        onError: () => {
          toast({ title: "Gagal menyimpan", variant: "destructive" });
        }
      }
    );
  };

  const handleQRISUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingQRIS(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `qris-${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      const { error: uploadError, data } = await supabase.storage
        .from('payment-proofs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(fileName);

      setQrisUrl(publicUrlData.publicUrl);
      
      // Auto-save settings with new QRIS
      updateMutation.mutate(
        { data: { ...form.getValues(), qris_image: publicUrlData.publicUrl } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
            toast({ title: "QRIS berhasil diunggah" });
          }
        }
      );
    } catch (error) {
      console.error(error);
      toast({ title: "Gagal mengunggah QRIS", variant: "destructive" });
    } finally {
      setUploadingQRIS(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pengaturan</h1>
        <p className="text-muted-foreground">Kelola informasi pembayaran dan template sistem.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>QRIS Pembayaran</CardTitle>
            <CardDescription>Upload gambar QRIS untuk memudahkan pembayaran pendaftar.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {qrisUrl && (
              <div className="w-48 h-48 border rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
                <img src={qrisUrl} alt="QRIS" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex items-center gap-4">
              <Button asChild variant="outline" disabled={uploadingQRIS}>
                <label className="cursor-pointer">
                  {uploadingQRIS ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                  {uploadingQRIS ? "Mengunggah..." : "Upload QRIS Baru"}
                  <input type="file" className="hidden" accept="image/*" onChange={handleQRISUpload} />
                </label>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Rekening Bank</CardTitle>
                <CardDescription>Ditampilkan kepada pendaftar di langkah pembayaran.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <FormField control={form.control} name="bank_name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Bank</FormLabel>
                    <FormControl><Input placeholder="BCA / Mandiri / BSI" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="account_number" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nomor Rekening</FormLabel>
                    <FormControl><Input placeholder="1234567890" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="account_holder" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Atas Nama</FormLabel>
                    <FormControl><Input placeholder="PT KAFA Edukasi" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informasi Kontak & Lokasi</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <FormField control={form.control} name="whatsapp_group" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link Grup WhatsApp</FormLabel>
                    <FormControl><Input placeholder="https://chat.whatsapp.com/..." {...field} /></FormControl>
                    <FormDescription>Link untuk peserta yang sudah diverifikasi</FormDescription>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alamat Lengkap KAFA</FormLabel>
                    <FormControl><Textarea placeholder="Jl. Pendidikan No. 123..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, BookOpen, Brain, Users, ChevronRight, Star } from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <Star className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-primary">KAFA</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="hidden sm:flex">Admin</Button>
            </Link>
            <Link href="/daftar">
              <Button size="sm">Daftar Sekarang</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 md:py-32 px-4 container mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 mx-auto">
            Pendaftaran Tahun Ajaran 2024 Dibuka
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-tight">
            Membangun Generasi <span className="text-primary">Inovator</span> Masa Depan
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            KAFA adalah pusat pendidikan anak modern yang fokus pada pengembangan keterampilan abad 21 melalui Coding, Robotika, AI, dan Public Speaking.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/daftar">
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base">
                Mulai Pendaftaran <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base">
              Pelajari Program
            </Button>
          </div>
        </section>

        <section className="py-20 bg-slate-50 px-4">
          <div className="container mx-auto">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight">Program Pilihan Kami</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Kurikulum yang dirancang khusus untuk menyesuaikan dengan tahap perkembangan anak.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover-elevate transition-all border-none shadow-sm">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                    <BookOpen className="text-blue-600 w-6 h-6" />
                  </div>
                  <CardTitle>Coding</CardTitle>
                  <CardDescription>Usia 7-15 Tahun</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Dasar-dasar pemrograman logika dan pembuatan aplikasi sederhana.</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all border-none shadow-sm">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center mb-4">
                    <Shield className="text-orange-600 w-6 h-6" />
                  </div>
                  <CardTitle>Robotika</CardTitle>
                  <CardDescription>Usia 8-15 Tahun</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Merakit dan memprogram robot interaktif untuk memecahkan masalah.</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all border-none shadow-sm">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                    <Brain className="text-purple-600 w-6 h-6" />
                  </div>
                  <CardTitle>Artificial Intelligence</CardTitle>
                  <CardDescription>Usia 12-17 Tahun</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Pengenalan konsep AI dan machine learning dengan pendekatan praktis.</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate transition-all border-none shadow-sm">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
                    <Users className="text-green-600 w-6 h-6" />
                  </div>
                  <CardTitle>Public Speaking</CardTitle>
                  <CardDescription>Usia 9-16 Tahun</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Membangun kepercayaan diri dan keterampilan komunikasi efektif.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-24 px-4 container mx-auto">
          <div className="bg-primary rounded-3xl p-8 md:p-16 text-center text-primary-foreground space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl pointer-events-none"></div>
            
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight max-w-3xl mx-auto relative z-10">
              Siap untuk memulai perjalanan belajar anak Anda?
            </h2>
            <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto relative z-10">
              Bergabunglah dengan ratusan orang tua lainnya yang telah mempercayakan pendidikan masa depan anak mereka pada KAFA.
            </p>
            <div className="relative z-10">
              <Link href="/daftar">
                <Button size="lg" variant="secondary" className="h-14 px-8 text-base font-semibold text-primary">
                  Daftar Sekarang
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 py-12 px-4 text-slate-400">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <Star className="text-white w-4 h-4" />
              </div>
              <span className="font-bold text-lg">KAFA</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed">
              Membangun generasi inovator masa depan melalui pendidikan berbasis teknologi dan komunikasi.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Tautan</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Beranda</Link></li>
              <li><Link href="/daftar" className="hover:text-white transition-colors">Pendaftaran</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Admin Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Kontak</h4>
            <ul className="space-y-2 text-sm">
              <li>info@kafa.edu</li>
              <li>+62 812 3456 7890</li>
              <li>Jakarta, Indonesia</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto mt-12 pt-8 border-t border-slate-800 text-sm text-center">
          &copy; {new Date().getFullYear()} KAFA Education Center. Hak Cipta Dilindungi.
        </div>
      </footer>
    </div>
  );
}

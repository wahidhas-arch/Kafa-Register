import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { LandingPage } from "@/pages/LandingPage";
import { RegistrationPage } from "@/pages/RegistrationPage";
import { SuccessPage } from "@/pages/SuccessPage";

import { AdminLogin } from "@/pages/admin/AdminLogin";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Dashboard } from "@/pages/admin/Dashboard";
import { Programs } from "@/pages/admin/Programs";
import { Batches } from "@/pages/admin/Batches";
import { Registrations } from "@/pages/admin/Registrations";
import { Payments } from "@/pages/admin/Payments";
import { Settings } from "@/pages/admin/Settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminRoutes() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin/dashboard" component={Dashboard} />
        <Route path="/admin/program" component={Programs} />
        <Route path="/admin/batch" component={Batches} />
        <Route path="/admin/pendaftar" component={Registrations} />
        <Route path="/admin/pembayaran" component={Payments} />
        <Route path="/admin/pengaturan" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/daftar" component={RegistrationPage} />
      <Route path="/sukses" component={SuccessPage} />
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/*" component={AdminRoutes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { ROUTES } from "@/routes/paths";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Subscription from "./pages/Subscription";
import ReportPollution from "./pages/ReportPollution";
import MediatorDashboard from "./pages/MediatorDashboard";
import VMCWorkerDashboard from "./pages/VMCWorkerDashboard";
import AdminPanel from "./pages/AdminPanel";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import Signup from "./components/layout/signup";
import About from "./components/layout/About";
import HowItWorks from "./components/layout/how-it-works";
import Activities from "./components/layout/activities";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.HOME} element={<Index />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
          <Route path={ROUTES.DASHBOARD_PROFILE} element={<Profile />} />
          <Route path={ROUTES.DASHBOARD_REPORTS} element={<Dashboard />} />
          <Route path={ROUTES.DASHBOARD_WALLET} element={<Profile />} />
          <Route path={ROUTES.SUBSCRIPTION} element={<Subscription />} />
          <Route path={ROUTES.REPORT} element={<ReportPollution />} />
          <Route path={ROUTES.MEDIATOR} element={<MediatorDashboard />} />
          <Route path={ROUTES.VMC_WORKER} element={<VMCWorkerDashboard />} />
          <Route path={ROUTES.ADMIN} element={<AdminPanel />} />
          <Route path={ROUTES.SIGNUP} element={<Signup />} />
          <Route path={ROUTES.ABOUT} element={<About />} />
          <Route path={ROUTES.CONTACT} element={<Contact />} />
          <Route path={ROUTES.HOW_IT_WORKS} element={<HowItWorks />} />
          <Route path={ROUTES.ACTIVITIES} element={<Activities />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;

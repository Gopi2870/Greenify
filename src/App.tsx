import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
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
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/profile" element={<Profile />} />
          <Route path="/dashboard/reports" element={<Dashboard />} />
          <Route path="/dashboard/wallet" element={<Profile />} />
          <Route path="/subscription" element={<Subscription />} />
          <Route path="/report" element={<ReportPollution />} />
          <Route path="/mediator" element={<MediatorDashboard />} />
          <Route path="/vmc-worker" element={<VMCWorkerDashboard />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SubmitComplaint from "./pages/SubmitComplaint";
import TrackComplaint from "./pages/TrackComplaint";
import NotFound from "./pages/NotFound";
import DeptAdminLogin from "./pages/DeptAdminLogin";
import ProtectedRoute from "./pages/ProctedRoute";
import DeptAdminDashboard from "./pages/DeptAdminDashboard";
import UserDashboard from "./pages/UserDashboard";
const queryClient = new QueryClient();
const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/submit-complaint" element={<SubmitComplaint />} />
            <Route path="/track-complaint" element={<TrackComplaint />} />
            <Route path="/admin-login" element={<DeptAdminLogin />} />
            <Route path="/dashboard" element={<Navigate to="/admin-login" replace />} />
            <Route path="/dept-admin-dashboard" element={<DeptAdminDashboard />} />
            <Route
            path="/dept-admin-dashboard"
            element={
              <ProtectedRoute>
                <DeptAdminDashboard />
              </ProtectedRoute>
            }
          />
            <Route path="/user-dashboard" element={<UserDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);
export default App;

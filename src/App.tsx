import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RoleProtectedRoute } from "@/components/RoleProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import NewRepository from "./pages/NewRepository";
import Repository from "./pages/Repository";
import Profile from "./pages/Profile";
import Explore from "./pages/Explore";
import Settings from "./pages/Settings";
import About from "./pages/About";
import Docs from "./pages/Docs";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRepositories from "./pages/admin/AdminRepositories";
import AdminSecurity from "./pages/admin/AdminSecurity";
import AdminSettingsPage from "./pages/admin/AdminSettings";
import SuperUserDashboard from "./pages/superuser/SuperUserDashboard";
import SuperUserAdmins from "./pages/superuser/SuperUserAdmins";
import SuperUserInfrastructure from "./pages/superuser/SuperUserInfrastructure";
import SuperUserAudit from "./pages/superuser/SuperUserAudit";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/new" element={<ProtectedRoute><NewRepository /></ProtectedRoute>} />
            <Route path="/repo/:owner/:repo" element={<Repository />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

            {/* Public Pages */}
            <Route path="/about" element={<About />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<RoleProtectedRoute allowedRoles={["admin", "superuser"]}><AdminDashboard /></RoleProtectedRoute>} />
            <Route path="/admin/users" element={<RoleProtectedRoute allowedRoles={["admin", "superuser"]}><AdminUsers /></RoleProtectedRoute>} />
            <Route path="/admin/repositories" element={<RoleProtectedRoute allowedRoles={["admin", "superuser"]}><AdminRepositories /></RoleProtectedRoute>} />
            <Route path="/admin/security" element={<RoleProtectedRoute allowedRoles={["admin", "superuser"]}><AdminSecurity /></RoleProtectedRoute>} />
            <Route path="/admin/settings" element={<RoleProtectedRoute allowedRoles={["admin", "superuser"]}><AdminSettingsPage /></RoleProtectedRoute>} />

            {/* Super User Routes */}
            <Route path="/superuser" element={<RoleProtectedRoute allowedRoles={["superuser"]}><SuperUserDashboard /></RoleProtectedRoute>} />
            <Route path="/superuser/admins" element={<RoleProtectedRoute allowedRoles={["superuser"]}><SuperUserAdmins /></RoleProtectedRoute>} />
            <Route path="/superuser/infrastructure" element={<RoleProtectedRoute allowedRoles={["superuser"]}><SuperUserInfrastructure /></RoleProtectedRoute>} />
            <Route path="/superuser/audit" element={<RoleProtectedRoute allowedRoles={["superuser"]}><SuperUserAudit /></RoleProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

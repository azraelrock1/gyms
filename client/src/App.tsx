import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

// Pages
import Home from "./pages/Home";
import Setup from "./pages/Setup";
import Login from "./pages/Login";

// Client Pages
import ClientDashboard from "./pages/client/Dashboard";
import ClientMembership from "./pages/client/Membership";
import ClientClasses from "./pages/client/Classes";
import ClientShop from "./pages/client/Shop";
import ClientCart from "./pages/client/Cart";
import ClientOrders from "./pages/client/Orders";
import ClientProgress from "./pages/client/Progress";
import ClientProfile from "./pages/client/Profile";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminMembers from "./pages/admin/Members";
import AdminMemberships from "./pages/admin/Memberships";
import AdminPlans from "./pages/admin/Plans";
import AdminClasses from "./pages/admin/Classes";
import AdminSchedules from "./pages/admin/Schedules";
import AdminInstructors from "./pages/admin/Instructors";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminCheckIns from "./pages/admin/CheckIns";
import AdminSettings from "./pages/admin/Settings";

// Protected Route Component
function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading, isAuthenticated } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full gold-gradient" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  if (adminOnly && user?.role !== 'admin') {
    return <Redirect to="/dashboard" />;
  }
  
  return <>{children}</>;
}

// Setup Check Component
function SetupCheck({ children }: { children: React.ReactNode }) {
  const { data: gymSettings, isLoading } = trpc.gym.getSettings.useQuery();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full gold-gradient" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }
  
  if (!gymSettings?.isSetupComplete) {
    return <Setup />;
  }
  
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/setup" component={Setup} />
      
      {/* Client Routes */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <ClientDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/membership">
        <ProtectedRoute>
          <ClientMembership />
        </ProtectedRoute>
      </Route>
      <Route path="/classes">
        <ProtectedRoute>
          <ClientClasses />
        </ProtectedRoute>
      </Route>
      <Route path="/shop">
        <ProtectedRoute>
          <ClientShop />
        </ProtectedRoute>
      </Route>
      <Route path="/cart">
        <ProtectedRoute>
          <ClientCart />
        </ProtectedRoute>
      </Route>
      <Route path="/orders">
        <ProtectedRoute>
          <ClientOrders />
        </ProtectedRoute>
      </Route>
      <Route path="/progress">
        <ProtectedRoute>
          <ClientProgress />
        </ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute>
          <ClientProfile />
        </ProtectedRoute>
      </Route>
      
      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute adminOnly>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/members">
        <ProtectedRoute adminOnly>
          <AdminMembers />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/memberships">
        <ProtectedRoute adminOnly>
          <AdminMemberships />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/plans">
        <ProtectedRoute adminOnly>
          <AdminPlans />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/classes">
        <ProtectedRoute adminOnly>
          <AdminClasses />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/schedules">
        <ProtectedRoute adminOnly>
          <AdminSchedules />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/instructors">
        <ProtectedRoute adminOnly>
          <AdminInstructors />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute adminOnly>
          <AdminProducts />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/orders">
        <ProtectedRoute adminOnly>
          <AdminOrders />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/checkins">
        <ProtectedRoute adminOnly>
          <AdminCheckIns />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/settings">
        <ProtectedRoute adminOnly>
          <AdminSettings />
        </ProtectedRoute>
      </Route>
      
      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <SetupCheck>
            <Router />
          </SetupCheck>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

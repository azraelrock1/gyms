import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { 
  Dumbbell, 
  LayoutDashboard, 
  Users,
  CreditCard, 
  Calendar, 
  Clock,
  UserCheck,
  ShoppingBag, 
  Package,
  ClipboardCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Miembros", icon: Users },
  { href: "/admin/memberships", label: "Membresías", icon: CreditCard },
  { href: "/admin/plans", label: "Planes", icon: CreditCard },
  { href: "/admin/classes", label: "Clases", icon: Calendar },
  { href: "/admin/schedules", label: "Horarios", icon: Clock },
  { href: "/admin/instructors", label: "Instructores", icon: UserCheck },
  { href: "/admin/products", label: "Productos", icon: ShoppingBag },
  { href: "/admin/orders", label: "Pedidos", icon: Package },
  { href: "/admin/checkins", label: "Check-ins", icon: ClipboardCheck },
  { href: "/admin/settings", label: "Configuración", icon: Settings },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
}

export default function AdminLayout({ children, title, description }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const { data: gymSettings } = trpc.gym.getSettings.useQuery();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-lg">{gymSettings?.gymName || "GymCMS Pro"}</span>
                <span className="text-xs text-muted-foreground block">Panel de Administración</span>
              </div>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm" className="hidden sm:flex">
                <Home className="w-4 h-4 mr-2" />
                Ver Sitio
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center">
                <span className="text-sm font-medium text-primary-foreground">
                  {user?.name?.charAt(0) || "A"}
                </span>
              </div>
              <span className="text-sm font-medium hidden sm:inline">{user?.name || "Admin"}</span>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur" onClick={() => setMobileMenuOpen(false)} />
          <nav className="absolute top-16 left-0 bottom-0 w-72 bg-card border-r border-border p-4 overflow-y-auto">
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <div className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                      isActive 
                        ? "gold-gradient text-primary-foreground" 
                        : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                    )}>
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Cerrar Sesión</span>
              </button>
            </div>
          </nav>
        </div>
      )}
      
      {/* Desktop Sidebar */}
      <aside className="fixed top-16 left-0 bottom-0 w-64 border-r border-border bg-card/50 hidden lg:block overflow-y-auto">
        <nav className="p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  isActive 
                    ? "gold-gradient text-primary-foreground" 
                    : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border bg-card/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="pt-16 lg:pl-64">
        <div className="p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">{title}</h1>
            {description && <p className="text-muted-foreground mt-1">{description}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

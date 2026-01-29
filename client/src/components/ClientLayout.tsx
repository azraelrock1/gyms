import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { 
  Dumbbell, 
  LayoutDashboard, 
  CreditCard, 
  Calendar, 
  ShoppingBag, 
  ShoppingCart,
  Package,
  TrendingUp,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/membership", label: "Mi Membresía", icon: CreditCard },
  { href: "/classes", label: "Clases", icon: Calendar },
  { href: "/shop", label: "Tienda", icon: ShoppingBag },
  { href: "/cart", label: "Carrito", icon: ShoppingCart },
  { href: "/orders", label: "Mis Pedidos", icon: Package },
  { href: "/progress", label: "Mi Progreso", icon: TrendingUp },
  { href: "/profile", label: "Perfil", icon: User },
];

interface ClientLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
}

export default function ClientLayout({ children, title, description }: ClientLayoutProps) {
  const { user, logout } = useAuth();
  const { data: gymSettings } = trpc.gym.getSettings.useQuery();
  const { data: cart } = trpc.cart.get.useQuery();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const cartCount = cart?.reduce((sum, item) => sum + item.cartItem.quantity, 0) || 0;
  
  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg hidden sm:inline">{gymSettings?.gymName || "GymCMS Pro"}</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/cart" className="relative">
              <Button variant="ghost" size="icon">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full gold-gradient text-xs flex items-center justify-center text-primary-foreground">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin">
                <Button variant="outline" size="sm" className="hidden sm:flex">
                  Panel Admin
                </Button>
              </Link>
            )}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-medium hidden sm:inline">{user?.name || "Usuario"}</span>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur" onClick={() => setMobileMenuOpen(false)} />
          <nav className="absolute top-16 left-0 bottom-0 w-72 bg-card border-r border-border p-4">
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
                      {item.href === "/cart" && cartCount > 0 && (
                        <span className="ml-auto w-5 h-5 rounded-full bg-primary/20 text-xs flex items-center justify-center">
                          {cartCount}
                        </span>
                      )}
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
      <aside className="fixed top-16 left-0 bottom-0 w-64 border-r border-border bg-card/50 hidden lg:block">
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
                  {item.href === "/cart" && cartCount > 0 && (
                    <span className="ml-auto w-5 h-5 rounded-full bg-primary/20 text-xs flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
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
        <div className="container py-8">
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

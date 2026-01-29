import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { 
  Dumbbell, 
  Users, 
  Calendar, 
  ShoppingBag, 
  Award,
  Clock,
  ArrowRight,
  CheckCircle2,
  Star,
  Zap
} from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: gymSettings } = trpc.gym.getSettings.useQuery();
  const { data: plans } = trpc.plans.getAll.useQuery({ activeOnly: true });
  
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-effect">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">{gymSettings?.gymName || "GymCMS Pro"}</span>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {user?.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">Panel Admin</Button>
                  </Link>
                )}
                <Link href="/dashboard">
                  <Button className="gold-gradient text-primary-foreground hover:opacity-90" size="sm">
                    Mi Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <Button 
                className="gold-gradient text-primary-foreground hover:opacity-90" 
                size="sm"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Iniciar Sesión
              </Button>
            )}
          </div>
        </div>
      </nav>
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[80px]" />
        </div>
        
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Transforma tu cuerpo, transforma tu vida
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Bienvenido a{" "}
              <span className="gold-text">{gymSettings?.gymName || "GymCMS Pro"}</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              El gimnasio más completo con las mejores instalaciones, instructores certificados y una comunidad que te apoya en cada paso de tu transformación.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="gold-gradient text-primary-foreground hover:opacity-90 w-full sm:w-auto">
                    Ir a Mi Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gold-gradient text-primary-foreground hover:opacity-90"
                  onClick={() => window.location.href = getLoginUrl()}
                >
                  Comenzar Ahora
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
              <Link href="/classes">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Ver Clases
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">¿Por qué elegirnos?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Ofrecemos una experiencia fitness completa con todo lo que necesitas para alcanzar tus metas
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-border/50 bg-card/50 backdrop-blur card-hover">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center mb-4">
                  <Dumbbell className="w-6 h-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-lg">Equipamiento Premium</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Máquinas de última generación y equipos de peso libre para todos los niveles
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-border/50 bg-card/50 backdrop-blur card-hover">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-lg">Instructores Expertos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Entrenadores certificados listos para guiarte en tu transformación
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-border/50 bg-card/50 backdrop-blur card-hover">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-lg">Clases Grupales</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Variedad de clases para todos los gustos: yoga, spinning, crossfit y más
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-border/50 bg-card/50 backdrop-blur card-hover">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-lg">Horario Extendido</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Abierto de {gymSettings?.openingTime || "06:00"} a {gymSettings?.closingTime || "22:00"} para tu conveniencia
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* Pricing Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Planes de Membresía</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Elige el plan que mejor se adapte a tus necesidades y comienza tu transformación hoy
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans?.map((plan, index) => (
              <Card 
                key={plan.id} 
                className={`border-border/50 bg-card/50 backdrop-blur card-hover relative ${
                  index === 1 ? "ring-2 ring-primary" : ""
                }`}
              >
                {index === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full gold-gradient text-primary-foreground text-xs font-medium">
                      Más Popular
                    </span>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold gold-text">${plan.price}</span>
                    <span className="text-muted-foreground">
                      /{plan.durationMonths === 1 ? "mes" : `${plan.durationMonths} meses`}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {(plan.features as string[] || []).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${index === 1 ? "gold-gradient text-primary-foreground hover:opacity-90" : ""}`}
                    variant={index === 1 ? "default" : "outline"}
                    onClick={() => {
                      if (!isAuthenticated) {
                        window.location.href = getLoginUrl();
                      }
                    }}
                  >
                    {isAuthenticated ? "Seleccionar Plan" : "Comenzar"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <Card className="border-border/50 bg-card/50 backdrop-blur overflow-hidden">
            <div className="relative p-8 md:p-12">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
              <div className="relative z-10 max-w-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-primary" />
                  <span className="text-primary font-medium">Únete a nuestra comunidad</span>
                </div>
                <h2 className="text-3xl font-bold mb-4">
                  ¿Listo para comenzar tu transformación?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Únete a cientos de miembros que ya están alcanzando sus metas fitness. 
                  Tu primera visita es gratis.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  {isAuthenticated ? (
                    <Link href="/dashboard">
                      <Button size="lg" className="gold-gradient text-primary-foreground hover:opacity-90">
                        Ir a Mi Dashboard
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  ) : (
                    <Button 
                      size="lg" 
                      className="gold-gradient text-primary-foreground hover:opacity-90"
                      onClick={() => window.location.href = getLoginUrl()}
                    >
                      Registrarme Ahora
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gold-gradient flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">{gymSettings?.gymName || "GymCMS Pro"}</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              {gymSettings?.address && <span>{gymSettings.address}</span>}
              {gymSettings?.phone && <span>{gymSettings.phone}</span>}
              {gymSettings?.email && <span>{gymSettings.email}</span>}
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {gymSettings?.gymName || "GymCMS Pro"}. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { 
  Dumbbell, 
  Building2, 
  Clock, 
  CreditCard, 
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Bienvenida", icon: Sparkles },
  { id: 2, title: "Información del Gimnasio", icon: Building2 },
  { id: 3, title: "Horarios", icon: Clock },
  { id: 4, title: "Planes de Membresía", icon: CreditCard },
  { id: 5, title: "Completado", icon: CheckCircle2 },
];

const DEFAULT_PLANS = [
  { name: "Plan Mensual", durationMonths: 1, price: "49.99", features: ["Acceso ilimitado al gimnasio", "Clases grupales incluidas", "Casillero personal"] },
  { name: "Plan Trimestral", durationMonths: 3, price: "129.99", features: ["Acceso ilimitado al gimnasio", "Clases grupales incluidas", "Casillero personal", "1 sesión con entrenador"] },
  { name: "Plan Anual", durationMonths: 12, price: "449.99", features: ["Acceso ilimitado al gimnasio", "Clases grupales incluidas", "Casillero personal", "4 sesiones con entrenador", "Descuento en tienda"] },
];

export default function Setup() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  
  const [gymData, setGymData] = useState({
    gymName: "",
    address: "",
    phone: "",
    email: "",
    openingTime: "06:00",
    closingTime: "22:00",
    currency: "USD",
    timezone: "America/Mexico_City",
  });
  
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  
  const createSettings = trpc.gym.createSettings.useMutation({
    onSuccess: () => {
      setCurrentStep(5);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const createPlan = trpc.plans.create.useMutation();
  
  const handleComplete = async () => {
    try {
      // Create gym settings
      await createSettings.mutateAsync(gymData);
      
      // Create membership plans
      for (const plan of plans) {
        await createPlan.mutateAsync(plan);
      }
      
      toast.success("¡Configuración completada!");
    } catch (error) {
      console.error(error);
    }
  };
  
  const handleFinish = () => {
    navigate("/admin");
    window.location.reload();
  };
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl gold-gradient flex items-center justify-center mb-4">
              <Dumbbell className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Configuración Inicial</CardTitle>
            <CardDescription>
              Inicia sesión como administrador para configurar tu gimnasio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full gold-gradient text-primary-foreground hover:opacity-90"
              onClick={() => window.location.href = getLoginUrl()}
            >
              Iniciar Sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Acceso Restringido</CardTitle>
            <CardDescription>
              Solo los administradores pueden configurar el gimnasio
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-secondary z-50">
        <div 
          className="h-full gold-gradient transition-all duration-500"
          style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
        />
      </div>
      
      {/* Steps Indicator */}
      <div className="container py-8">
        <div className="flex justify-center gap-2 mb-8">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                  currentStep === step.id
                    ? "gold-gradient text-primary-foreground"
                    : currentStep > step.id
                    ? "bg-primary/20 text-primary"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-medium">{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="container max-w-2xl pb-24">
        {/* Step 1: Welcome */}
        {currentStep === 1 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader className="text-center pb-8">
              <div className="mx-auto w-20 h-20 rounded-2xl gold-gradient flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10 text-primary-foreground" />
              </div>
              <CardTitle className="text-3xl mb-2">
                ¡Bienvenido a <span className="gold-text">GymCMS Pro</span>!
              </CardTitle>
              <CardDescription className="text-lg">
                Vamos a configurar tu gimnasio en unos simples pasos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary/50">
                  <Building2 className="w-6 h-6 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Información del Gimnasio</h4>
                    <p className="text-sm text-muted-foreground">Configura el nombre, dirección y datos de contacto</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary/50">
                  <Clock className="w-6 h-6 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Horarios de Operación</h4>
                    <p className="text-sm text-muted-foreground">Define los horarios de apertura y cierre</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary/50">
                  <CreditCard className="w-6 h-6 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Planes de Membresía</h4>
                    <p className="text-sm text-muted-foreground">Crea tus planes de membresía iniciales</p>
                  </div>
                </div>
              </div>
              <Button 
                className="w-full gold-gradient text-primary-foreground hover:opacity-90"
                onClick={() => setCurrentStep(2)}
              >
                Comenzar Configuración
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}
        
        {/* Step 2: Gym Info */}
        {currentStep === 2 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Información del Gimnasio
              </CardTitle>
              <CardDescription>
                Ingresa los datos básicos de tu gimnasio
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gymName">Nombre del Gimnasio *</Label>
                <Input
                  id="gymName"
                  placeholder="Ej: PowerFit Gym"
                  value={gymData.gymName}
                  onChange={(e) => setGymData({ ...gymData, gymName: e.target.value })}
                  className="bg-secondary/50 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Textarea
                  id="address"
                  placeholder="Dirección completa del gimnasio"
                  value={gymData.address}
                  onChange={(e) => setGymData({ ...gymData, address: e.target.value })}
                  className="bg-secondary/50 border-border/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    placeholder="+1 234 567 8900"
                    value={gymData.phone}
                    onChange={(e) => setGymData({ ...gymData, phone: e.target.value })}
                    className="bg-secondary/50 border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="contacto@gimnasio.com"
                    value={gymData.email}
                    onChange={(e) => setGymData({ ...gymData, email: e.target.value })}
                    className="bg-secondary/50 border-border/50"
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(1)}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Atrás
                </Button>
                <Button 
                  className="flex-1 gold-gradient text-primary-foreground hover:opacity-90"
                  onClick={() => setCurrentStep(3)}
                  disabled={!gymData.gymName}
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Step 3: Schedule */}
        {currentStep === 3 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Horarios de Operación
              </CardTitle>
              <CardDescription>
                Define los horarios de apertura y cierre de tu gimnasio
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="openingTime">Hora de Apertura</Label>
                  <Input
                    id="openingTime"
                    type="time"
                    value={gymData.openingTime}
                    onChange={(e) => setGymData({ ...gymData, openingTime: e.target.value })}
                    className="bg-secondary/50 border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="closingTime">Hora de Cierre</Label>
                  <Input
                    id="closingTime"
                    type="time"
                    value={gymData.closingTime}
                    onChange={(e) => setGymData({ ...gymData, closingTime: e.target.value })}
                    className="bg-secondary/50 border-border/50"
                  />
                </div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border/50">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Horario configurado:</strong><br />
                  {gymData.openingTime} - {gymData.closingTime}
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(2)}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Atrás
                </Button>
                <Button 
                  className="flex-1 gold-gradient text-primary-foreground hover:opacity-90"
                  onClick={() => setCurrentStep(4)}
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Step 4: Plans */}
        {currentStep === 4 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Planes de Membresía
              </CardTitle>
              <CardDescription>
                Revisa y personaliza los planes de membresía predefinidos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {plans.map((plan, index) => (
                <div key={index} className="p-4 rounded-lg bg-secondary/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <Input
                      value={plan.name}
                      onChange={(e) => {
                        const newPlans = [...plans];
                        newPlans[index].name = e.target.value;
                        setPlans(newPlans);
                      }}
                      className="font-medium bg-transparent border-none p-0 h-auto text-lg"
                    />
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        value={plan.price}
                        onChange={(e) => {
                          const newPlans = [...plans];
                          newPlans[index].price = e.target.value;
                          setPlans(newPlans);
                        }}
                        className="w-24 bg-transparent border-none p-0 h-auto text-xl font-bold text-primary text-right"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Duración: {plan.durationMonths} {plan.durationMonths === 1 ? "mes" : "meses"}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="flex gap-4 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(3)}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Atrás
                </Button>
                <Button 
                  className="flex-1 gold-gradient text-primary-foreground hover:opacity-90"
                  onClick={handleComplete}
                  disabled={createSettings.isPending}
                >
                  {createSettings.isPending ? "Guardando..." : "Completar Configuración"}
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Step 5: Complete */}
        {currentStep === 5 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader className="text-center pb-8">
              <div className="mx-auto w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <CardTitle className="text-3xl mb-2">
                ¡Configuración Completada!
              </CardTitle>
              <CardDescription className="text-lg">
                Tu gimnasio está listo para comenzar a operar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-secondary/50 border border-border/50">
                <h4 className="font-medium mb-2">{gymData.gymName}</h4>
                <p className="text-sm text-muted-foreground">
                  Horario: {gymData.openingTime} - {gymData.closingTime}
                </p>
                <p className="text-sm text-muted-foreground">
                  {plans.length} planes de membresía configurados
                </p>
              </div>
              <Button 
                className="w-full gold-gradient text-primary-foreground hover:opacity-90"
                onClick={handleFinish}
              >
                Ir al Panel de Administración
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

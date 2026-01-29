import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  CheckCircle2, 
  Clock,
  Calendar,
  Pause,
  Play,
  AlertCircle
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { es } from "date-fns/locale";

export default function ClientMembership() {
  const { data: membershipData } = trpc.memberships.getMy.useQuery();
  const { data: plans } = trpc.plans.getAll.useQuery({ activeOnly: true });
  const { data: payments } = trpc.payments.getMy.useQuery();
  
  const membership = membershipData?.membership;
  const plan = membershipData?.plan;
  
  const daysRemaining = membership?.endDate 
    ? differenceInDays(new Date(membership.endDate), new Date())
    : 0;
  
  const statusColors = {
    active: "bg-green-500/20 text-green-500",
    paused: "bg-yellow-500/20 text-yellow-500",
    expired: "bg-red-500/20 text-red-500",
    cancelled: "bg-gray-500/20 text-gray-500",
  };
  
  const statusLabels = {
    active: "Activa",
    paused: "Pausada",
    expired: "Vencida",
    cancelled: "Cancelada",
  };
  
  return (
    <ClientLayout title="Mi Membresía" description="Gestiona tu membresía y revisa tu historial de pagos">
      <div className="grid gap-6">
        {/* Current Membership */}
        {membership ? (
          <Card className="border-border/50 bg-card/50 backdrop-blur overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">{plan?.name || "Plan de Membresía"}</CardTitle>
                  <CardDescription>{plan?.description}</CardDescription>
                </div>
                <Badge className={statusColors[membership.status as keyof typeof statusColors]}>
                  {statusLabels[membership.status as keyof typeof statusLabels]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Fecha de Inicio</span>
                  </div>
                  <p className="font-semibold">
                    {format(new Date(membership.startDate), "d 'de' MMMM, yyyy", { locale: es })}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Fecha de Vencimiento</span>
                  </div>
                  <p className="font-semibold">
                    {format(new Date(membership.endDate), "d 'de' MMMM, yyyy", { locale: es })}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <CreditCard className="w-4 h-4" />
                    <span className="text-sm">Días Restantes</span>
                  </div>
                  <p className={`font-semibold text-2xl ${daysRemaining <= 7 ? "text-destructive" : "text-primary"}`}>
                    {daysRemaining > 0 ? daysRemaining : 0}
                  </p>
                </div>
              </div>
              
              {/* Features */}
              {plan?.features && (
                <div>
                  <h4 className="font-medium mb-3">Beneficios incluidos</h4>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(plan.features as string[]).map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
                {membership.status === "active" && (
                  <Button variant="outline">
                    <Pause className="w-4 h-4 mr-2" />
                    Pausar Membresía
                  </Button>
                )}
                {membership.status === "paused" && (
                  <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                    <Play className="w-4 h-4 mr-2" />
                    Reactivar Membresía
                  </Button>
                )}
                {(membership.status === "expired" || membership.status === "cancelled") && (
                  <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                    Renovar Membresía
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No tienes una membresía activa</h3>
              <p className="text-muted-foreground mb-6">
                Elige uno de nuestros planes para comenzar tu transformación
              </p>
            </CardContent>
          </Card>
        )}
        
        {/* Available Plans */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Planes Disponibles</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {plans?.map((p, index) => (
              <Card 
                key={p.id} 
                className={`border-border/50 bg-card/50 backdrop-blur card-hover ${
                  plan?.id === p.id ? "ring-2 ring-primary" : ""
                }`}
              >
                {index === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="gold-gradient text-primary-foreground">Más Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle>{p.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-3xl font-bold gold-text">${p.price}</span>
                    <span className="text-muted-foreground">
                      /{p.durationMonths === 1 ? "mes" : `${p.durationMonths} meses`}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-4">
                    {(p.features as string[] || []).slice(0, 4).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan?.id === p.id ? "" : "gold-gradient text-primary-foreground hover:opacity-90"}`}
                    variant={plan?.id === p.id ? "outline" : "default"}
                    disabled={plan?.id === p.id}
                  >
                    {plan?.id === p.id ? "Plan Actual" : "Seleccionar"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Payment History */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Historial de Pagos</CardTitle>
            <CardDescription>Tus pagos recientes de membresía</CardDescription>
          </CardHeader>
          <CardContent>
            {payments && payments.length > 0 ? (
              <div className="space-y-3">
                {payments.filter(p => p.type === "membership").slice(0, 5).map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        payment.status === "completed" ? "bg-green-500/20" : "bg-yellow-500/20"
                      }`}>
                        <CreditCard className={`w-5 h-5 ${
                          payment.status === "completed" ? "text-green-500" : "text-yellow-500"
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium">Pago de Membresía</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(payment.createdAt), "d MMM yyyy", { locale: es })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${payment.amount}</p>
                      <Badge variant={payment.status === "completed" ? "default" : "secondary"} className="text-xs">
                        {payment.status === "completed" ? "Completado" : "Pendiente"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No hay pagos registrados</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  );
}

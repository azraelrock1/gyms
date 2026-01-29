import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Activity
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function ClientDashboard() {
  const { data: membership } = trpc.memberships.getMy.useQuery();
  const { data: bookings } = trpc.bookings.getMy.useQuery();
  const { data: checkIns } = trpc.checkIns.getMy.useQuery();
  const { data: progress } = trpc.progress.getMy.useQuery();
  
  const createCheckIn = trpc.checkIns.create.useMutation({
    onSuccess: () => {
      window.location.reload();
    },
  });
  
  const upcomingBookings = bookings?.filter(b => 
    b.booking.status === "confirmed" && new Date(b.booking.bookingDate) >= new Date()
  ).slice(0, 3) || [];
  
  const recentCheckIns = checkIns?.slice(0, 5) || [];
  const latestProgress = progress?.[0];
  
  const membershipStatus = membership?.membership?.status;
  const isActive = membershipStatus === "active";
  
  return (
    <ClientLayout title="Mi Dashboard" description="Bienvenido de vuelta. Aquí tienes un resumen de tu actividad.">
      <div className="grid gap-6">
        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Membresía</p>
                  <p className="text-2xl font-bold mt-1">
                    {isActive ? (
                      <span className="text-green-500">Activa</span>
                    ) : membershipStatus === "paused" ? (
                      <span className="text-yellow-500">Pausada</span>
                    ) : (
                      <span className="text-red-500">Inactiva</span>
                    )}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  isActive ? "bg-green-500/20" : "bg-red-500/20"
                }`}>
                  <CreditCard className={`w-6 h-6 ${isActive ? "text-green-500" : "text-red-500"}`} />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Próximas Clases</p>
                  <p className="text-2xl font-bold mt-1">{upcomingBookings.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Check-ins este mes</p>
                  <p className="text-2xl font-bold mt-1">{recentCheckIns.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Último Peso</p>
                  <p className="text-2xl font-bold mt-1">
                    {latestProgress?.weight ? `${latestProgress.weight} kg` : "—"}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Check-in Button */}
        {isActive && (
          <Card className="border-border/50 bg-gradient-to-r from-primary/10 to-primary/5">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl gold-gradient flex items-center justify-center">
                    <Activity className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">¿Listo para entrenar?</h3>
                    <p className="text-muted-foreground">Registra tu entrada al gimnasio</p>
                  </div>
                </div>
                <Button 
                  className="gold-gradient text-primary-foreground hover:opacity-90 w-full sm:w-auto"
                  onClick={() => createCheckIn.mutate()}
                  disabled={createCheckIn.isPending}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  {createCheckIn.isPending ? "Registrando..." : "Hacer Check-in"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Membership Alert */}
        {!isActive && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-destructive/20 flex items-center justify-center">
                    <AlertCircle className="w-7 h-7 text-destructive" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Membresía Inactiva</h3>
                    <p className="text-muted-foreground">Renueva tu membresía para acceder a todas las funciones</p>
                  </div>
                </div>
                <Link href="/membership">
                  <Button variant="destructive" className="w-full sm:w-auto">
                    Renovar Membresía
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
        
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upcoming Classes */}
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Próximas Clases</CardTitle>
                  <CardDescription>Tus reservas confirmadas</CardDescription>
                </div>
                <Link href="/classes">
                  <Button variant="ghost" size="sm">
                    Ver todas
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingBookings.length > 0 ? (
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <div key={booking.booking.id} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                      <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{booking.class?.name || "Clase"}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(booking.booking.bookingDate), "EEEE d 'de' MMMM, HH:mm", { locale: es })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No tienes clases reservadas</p>
                  <Link href="/classes">
                    <Button variant="outline" className="mt-4">
                      Reservar una clase
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Recent Check-ins */}
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Últimos Check-ins</CardTitle>
                  <CardDescription>Tu historial de visitas recientes</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {recentCheckIns.length > 0 ? (
                <div className="space-y-3">
                  {recentCheckIns.map((checkIn) => (
                    <div key={checkIn.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Check-in</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(checkIn.checkInTime), "d MMM yyyy, HH:mm", { locale: es })}
                          </p>
                        </div>
                      </div>
                      {checkIn.checkOutTime && (
                        <span className="text-xs text-muted-foreground">
                          Salida: {format(new Date(checkIn.checkOutTime), "HH:mm")}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay check-ins recientes</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ClientLayout>
  );
}

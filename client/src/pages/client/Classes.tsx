import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Calendar, 
  Clock, 
  Users,
  MapPin,
  CheckCircle2,
  X
} from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default function ClientClasses() {
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());
  const { data: schedules } = trpc.schedules.getByDay.useQuery({ dayOfWeek: selectedDay });
  const { data: myBookings, refetch: refetchBookings } = trpc.bookings.getMy.useQuery();
  const { data: membership } = trpc.memberships.getMy.useQuery();
  
  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: () => {
      toast.success("¡Clase reservada exitosamente!");
      refetchBookings();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const cancelBooking = trpc.bookings.cancel.useMutation({
    onSuccess: () => {
      toast.success("Reserva cancelada");
      refetchBookings();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const isActive = membership?.membership?.status === "active";
  
  // Get the date for the selected day of the current week
  const getDateForDay = (dayIndex: number) => {
    const today = new Date();
    const currentDay = today.getDay();
    const diff = dayIndex - currentDay;
    return addDays(today, diff >= 0 ? diff : diff + 7);
  };
  
  const isBooked = (scheduleId: number) => {
    return myBookings?.some(b => 
      b.booking.scheduleId === scheduleId && 
      b.booking.status === "confirmed"
    );
  };
  
  const getBookingId = (scheduleId: number) => {
    const booking = myBookings?.find(b => 
      b.booking.scheduleId === scheduleId && 
      b.booking.status === "confirmed"
    );
    return booking?.booking.id;
  };
  
  return (
    <ClientLayout title="Clases" description="Explora y reserva clases grupales">
      <div className="grid gap-6">
        {/* Day Selector */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <Tabs value={selectedDay.toString()} onValueChange={(v) => setSelectedDay(parseInt(v))}>
              <TabsList className="grid grid-cols-7 w-full bg-secondary/50">
                {DAYS.map((day, index) => (
                  <TabsTrigger 
                    key={index} 
                    value={index.toString()}
                    className="data-[state=active]:gold-gradient data-[state=active]:text-primary-foreground"
                  >
                    <span className="hidden sm:inline">{day}</span>
                    <span className="sm:hidden">{day.slice(0, 3)}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Schedule */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {DAYS[selectedDay]}, {format(getDateForDay(selectedDay), "d 'de' MMMM", { locale: es })}
            </h2>
            <Badge variant="outline">{schedules?.length || 0} clases</Badge>
          </div>
          
          {schedules && schedules.length > 0 ? (
            <div className="grid gap-4">
              {schedules.map((item) => {
                const booked = isBooked(item.schedule.id);
                const bookingId = getBookingId(item.schedule.id);
                
                return (
                  <Card key={item.schedule.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-xl gold-gradient flex items-center justify-center shrink-0">
                            <Calendar className="w-7 h-7 text-primary-foreground" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold">{item.class?.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">{item.class?.description}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {item.schedule.startTime} - {item.schedule.endTime}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {item.class?.capacity} lugares
                              </span>
                              {item.schedule.room && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {item.schedule.room}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {booked ? (
                            <>
                              <Badge className="bg-green-500/20 text-green-500">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Reservado
                              </Badge>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => bookingId && cancelBooking.mutate({ id: bookingId })}
                                disabled={cancelBooking.isPending}
                              >
                                <X className="w-4 h-4 mr-1" />
                                Cancelar
                              </Button>
                            </>
                          ) : (
                            <Button 
                              className="gold-gradient text-primary-foreground hover:opacity-90"
                              disabled={!isActive || createBooking.isPending}
                              onClick={() => createBooking.mutate({
                                scheduleId: item.schedule.id,
                                bookingDate: getDateForDay(selectedDay),
                              })}
                            >
                              {createBooking.isPending ? "Reservando..." : "Reservar"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay clases programadas</h3>
                <p className="text-muted-foreground">
                  No hay clases disponibles para este día. Prueba con otro día de la semana.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* My Bookings */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Mis Reservas</CardTitle>
            <CardDescription>Tus próximas clases reservadas</CardDescription>
          </CardHeader>
          <CardContent>
            {myBookings && myBookings.filter(b => b.booking.status === "confirmed").length > 0 ? (
              <div className="space-y-3">
                {myBookings
                  .filter(b => b.booking.status === "confirmed")
                  .slice(0, 5)
                  .map((booking) => (
                    <div key={booking.booking.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{booking.class?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(booking.booking.bookingDate), "EEEE d 'de' MMMM", { locale: es })}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => cancelBooking.mutate({ id: booking.booking.id })}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No tienes reservas activas</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  );
}

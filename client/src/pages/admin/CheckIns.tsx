import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ClipboardCheck, Search, Clock, LogIn, LogOut } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";

export default function AdminCheckIns() {
  const [search, setSearch] = useState("");
  const { data: checkIns, refetch } = trpc.checkIns.getToday.useQuery();
  
  const checkout = trpc.checkIns.checkout.useMutation({
    onSuccess: () => { toast.success("Check-out registrado"); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const filteredCheckIns = checkIns?.filter((item: any) => 
    item.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.user?.email?.toLowerCase().includes(search.toLowerCase())
  );
  
  const todayCheckIns = filteredCheckIns?.filter((item: any) => {
    const checkInDate = new Date(item.checkIn.checkInTime);
    const today = new Date();
    return checkInDate.toDateString() === today.toDateString();
  });
  
  return (
    <AdminLayout title="Check-ins" description="Registro de asistencia de miembros">
      <div className="grid gap-6">
        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center">
                  <LogIn className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Check-ins Hoy</p>
                  <p className="text-2xl font-bold">{todayCheckIns?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <ClipboardCheck className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Actualmente en Gym</p>
                  <p className="text-2xl font-bold">{todayCheckIns?.filter((i: any) => !i.checkIn.checkOutTime).length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Registros</p>
                  <p className="text-2xl font-bold">{filteredCheckIns?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Search */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Buscar por nombre o email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-secondary/50 border-border/50" />
            </div>
          </CardContent>
        </Card>
        
        {/* Check-ins List */}
        {filteredCheckIns && filteredCheckIns.length > 0 ? (
          <div className="space-y-4">
            {filteredCheckIns.slice(0, 50).map((item: any) => (
              <Card key={item.checkIn.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center">
                        <span className="text-lg font-bold text-primary-foreground">{item.user?.name?.charAt(0) || "U"}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{item.user?.name || "Usuario"}</h3>
                        <p className="text-sm text-muted-foreground">{item.user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-sm">
                          <LogIn className="w-4 h-4 text-green-500" />
                          <span>{format(new Date(item.checkIn.checkInTime), "d MMM, HH:mm", { locale: es })}</span>
                        </div>
                        {item.checkIn.checkOutTime ? (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <LogOut className="w-4 h-4" />
                            <span>{format(new Date(item.checkIn.checkOutTime), "HH:mm", { locale: es })}</span>
                          </div>
                        ) : (
                          <Badge className="bg-green-500/20 text-green-500">En Gimnasio</Badge>
                        )}
                      </div>
                      {!item.checkIn.checkOutTime && (
                        <Button variant="outline" size="sm" onClick={() => checkout.mutate({ id: item.checkIn.id })}>
                          <LogOut className="w-4 h-4 mr-2" />Check-out
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <ClipboardCheck className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay check-ins</h3>
              <p className="text-muted-foreground">Los registros de asistencia aparecerán aquí</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Search,
  Calendar
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";

export default function AdminMemberships() {
  const [search, setSearch] = useState("");
  const { data: memberships } = trpc.memberships.getAll.useQuery();
  
  const filteredMemberships = memberships?.filter((m: any) => 
    m.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.plan?.name?.toLowerCase().includes(search.toLowerCase())
  );
  
  const statusColors: Record<string, string> = {
    active: "bg-green-500/20 text-green-500",
    paused: "bg-yellow-500/20 text-yellow-500",
    expired: "bg-red-500/20 text-red-500",
    cancelled: "bg-gray-500/20 text-gray-500",
  };
  
  const statusLabels: Record<string, string> = {
    active: "Activa",
    paused: "Pausada",
    expired: "Vencida",
    cancelled: "Cancelada",
  };
  
  return (
    <AdminLayout title="Membresías" description="Gestiona las membresías de los miembros">
      <div className="grid gap-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar membresías..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border/50"
                />
              </div>
              <Badge variant="outline" className="self-center">
                {filteredMemberships?.length || 0} membresías
              </Badge>
            </div>
          </CardContent>
        </Card>
        
        {filteredMemberships && filteredMemberships.length > 0 ? (
          <div className="grid gap-4">
            {filteredMemberships.map((item: any) => (
              <Card key={item.membership.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl gold-gradient flex items-center justify-center">
                        <CreditCard className="w-7 h-7 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{item.user?.name || "Usuario"}</h3>
                        <p className="text-muted-foreground">{item.plan?.name || "Plan"}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(item.membership.startDate), "d MMM yyyy", { locale: es })} - {format(new Date(item.membership.endDate), "d MMM yyyy", { locale: es })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={statusColors[item.membership.status] || statusColors.expired}>
                        {statusLabels[item.membership.status] || "Desconocido"}
                      </Badge>
                      <Button variant="outline" size="sm">Gestionar</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay membresías</h3>
              <p className="text-muted-foreground">
                Las membresías aparecerán aquí cuando los miembros se suscriban
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

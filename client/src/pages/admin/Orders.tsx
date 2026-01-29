import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Package, Search, Clock, CheckCircle2, XCircle, Truck } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  pending: { label: "Pendiente", icon: Clock, color: "bg-yellow-500/20 text-yellow-500" },
  processing: { label: "Procesando", icon: Truck, color: "bg-blue-500/20 text-blue-500" },
  completed: { label: "Completado", icon: CheckCircle2, color: "bg-green-500/20 text-green-500" },
  cancelled: { label: "Cancelado", icon: XCircle, color: "bg-red-500/20 text-red-500" },
  refunded: { label: "Reembolsado", icon: XCircle, color: "bg-gray-500/20 text-gray-500" },
};

export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data: orders, refetch } = trpc.orders.getAll.useQuery();
  
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success("Estado actualizado"); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const filteredOrders = orders?.filter((o: any) => {
    const matchesSearch = o.order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  
  return (
    <AdminLayout title="Pedidos" description="Gestiona los pedidos de la tienda">
      <div className="grid gap-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Buscar pedidos..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-secondary/50 border-border/50" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-secondary/50"><SelectValue placeholder="Estado" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="pending">Pendientes</SelectItem>
                  <SelectItem value="processing">Procesando</SelectItem>
                  <SelectItem value="completed">Completados</SelectItem>
                  <SelectItem value="cancelled">Cancelados</SelectItem>
                </SelectContent>
              </Select>
              <Badge variant="outline" className="self-center">{filteredOrders?.length || 0} pedidos</Badge>
            </div>
          </CardContent>
        </Card>
        
        {filteredOrders && filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((item: any) => {
              const status = statusConfig[item.order.status] || statusConfig.pending;
              const StatusIcon = status.icon;
              return (
                <Card key={item.order.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${status.color}`}>
                          <StatusIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{item.order.orderNumber}</h3>
                          <p className="text-sm text-muted-foreground">{item.user?.name || "Cliente"}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(item.order.createdAt), "d MMM yyyy, HH:mm", { locale: es })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xl font-bold gold-text">${item.order.total}</p>
                          <Badge className={status.color}>{status.label}</Badge>
                        </div>
                        <Select value={item.order.status} onValueChange={(v) => updateStatus.mutate({ id: item.order.id, status: v as "pending" | "processing" | "completed" | "cancelled" | "refunded" })}>
                          <SelectTrigger className="w-[140px] bg-secondary/50"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pendiente</SelectItem>
                            <SelectItem value="processing">Procesando</SelectItem>
                            <SelectItem value="completed">Completado</SelectItem>
                            <SelectItem value="cancelled">Cancelado</SelectItem>
                            <SelectItem value="refunded">Reembolsado</SelectItem>
                          </SelectContent>
                        </Select>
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
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay pedidos</h3>
              <p className="text-muted-foreground">Los pedidos aparecerán aquí cuando los clientes compren</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

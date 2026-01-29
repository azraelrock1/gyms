import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  Clock,
  CheckCircle2,
  XCircle,
  Truck
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const statusConfig = {
  pending: { label: "Pendiente", icon: Clock, color: "bg-yellow-500/20 text-yellow-500" },
  processing: { label: "Procesando", icon: Truck, color: "bg-blue-500/20 text-blue-500" },
  completed: { label: "Completado", icon: CheckCircle2, color: "bg-green-500/20 text-green-500" },
  cancelled: { label: "Cancelado", icon: XCircle, color: "bg-red-500/20 text-red-500" },
  refunded: { label: "Reembolsado", icon: XCircle, color: "bg-gray-500/20 text-gray-500" },
};

export default function ClientOrders() {
  const { data: orders } = trpc.orders.getMy.useQuery();
  
  return (
    <ClientLayout title="Mis Pedidos" description="Historial de tus compras">
      <div className="space-y-4">
        {orders && orders.length > 0 ? (
          orders.map((order) => {
            const status = statusConfig[order.status as keyof typeof statusConfig];
            const StatusIcon = status?.icon || Package;
            
            return (
              <Card key={order.id} className="border-border/50 bg-card/50 backdrop-blur">
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${status?.color}`}>
                        <StatusIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(order.createdAt), "d 'de' MMMM, yyyy - HH:mm", { locale: es })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={status?.color}>
                        {status?.label}
                      </Badge>
                      <span className="text-xl font-bold gold-text">${order.total}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>Subtotal: ${order.subtotal}</span>
                    {parseFloat(order.tax || "0") > 0 && <span>Impuestos: ${order.tax}</span>}
                    {parseFloat(order.discount || "0") > 0 && <span>Descuento: -${order.discount}</span>}
                  </div>
                  {order.notes && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Notas: {order.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tienes pedidos</h3>
              <p className="text-muted-foreground">
                Tus pedidos aparecerán aquí cuando realices una compra
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </ClientLayout>
  );
}

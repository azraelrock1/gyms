import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { 
  ShoppingCart, 
  Trash2,
  Plus,
  Minus,
  Package,
  ArrowRight
} from "lucide-react";

export default function ClientCart() {
  const [, navigate] = useLocation();
  const { data: cart, refetch } = trpc.cart.get.useQuery();
  
  const updateItem = trpc.cart.update.useMutation({
    onSuccess: () => refetch(),
  });
  
  const removeItem = trpc.cart.remove.useMutation({
    onSuccess: () => {
      toast.success("Producto eliminado");
      refetch();
    },
  });
  
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success("¡Pedido creado exitosamente!");
      navigate("/orders");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const subtotal = cart?.reduce((sum, item) => {
    return sum + (parseFloat(item.product?.price || "0") * item.cartItem.quantity);
  }, 0) || 0;
  
  const handleQuantityChange = (id: number, quantity: number) => {
    if (quantity < 1) return;
    updateItem.mutate({ id, quantity });
  };
  
  return (
    <ClientLayout title="Carrito" description="Revisa los productos en tu carrito">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart && cart.length > 0 ? (
            cart.map((item) => (
              <Card key={item.cartItem.id} className="border-border/50 bg-card/50 backdrop-blur">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-24 h-24 rounded-lg bg-secondary/50 shrink-0 overflow-hidden">
                      {item.product?.imageUrl ? (
                        <img 
                          src={item.product.imageUrl} 
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{item.product?.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {item.product?.description}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => removeItem.mutate({ id: item.cartItem.id })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityChange(item.cartItem.id, item.cartItem.quantity - 1)}
                            disabled={item.cartItem.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <Input
                            type="number"
                            value={item.cartItem.quantity}
                            onChange={(e) => handleQuantityChange(item.cartItem.id, parseInt(e.target.value) || 1)}
                            className="w-16 h-8 text-center bg-secondary/50"
                            min={1}
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityChange(item.cartItem.id, item.cartItem.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="font-semibold gold-text">
                          ${(parseFloat(item.product?.price || "0") * item.cartItem.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardContent className="p-12 text-center">
                <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Tu carrito está vacío</h3>
                <p className="text-muted-foreground mb-4">
                  Agrega productos desde nuestra tienda para comenzar
                </p>
                <Button 
                  onClick={() => navigate("/shop")}
                  className="gold-gradient text-primary-foreground hover:opacity-90"
                >
                  Ir a la Tienda
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Order Summary */}
        <div>
          <Card className="border-border/50 bg-card/50 backdrop-blur sticky top-24">
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Impuestos</span>
                <span>$0.00</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span className="gold-text text-xl">${subtotal.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full gold-gradient text-primary-foreground hover:opacity-90"
                disabled={!cart || cart.length === 0 || createOrder.isPending}
                onClick={() => createOrder.mutate({})}
              >
                {createOrder.isPending ? "Procesando..." : "Realizar Pedido"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </ClientLayout>
  );
}

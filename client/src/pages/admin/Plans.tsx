import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  CreditCard, 
  Plus,
  Edit,
  CheckCircle2
} from "lucide-react";
import { useState } from "react";

export default function AdminPlans() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    durationMonths: "1",
    features: "",
    isActive: true,
  });
  
  const { data: plans, refetch } = trpc.plans.getAll.useQuery({});
  
  const createPlan = trpc.plans.create.useMutation({
    onSuccess: () => {
      toast.success("Plan creado exitosamente");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });
  
  const updatePlan = trpc.plans.update.useMutation({
    onSuccess: () => {
      toast.success("Plan actualizado");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });
  
  const resetForm = () => {
    setFormData({ name: "", description: "", price: "", durationMonths: "1", features: "", isActive: true });
    setEditingPlan(null);
  };
  
  const handleEdit = (plan: any) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || "",
      price: plan.price,
      durationMonths: plan.durationMonths.toString(),
      features: Array.isArray(plan.features) ? plan.features.join("\n") : "",
      isActive: plan.isActive,
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: formData.name,
      description: formData.description || undefined,
      price: formData.price,
      durationMonths: parseInt(formData.durationMonths),
      features: formData.features.split("\n").filter(f => f.trim()),
      isActive: formData.isActive,
    };
    
    if (editingPlan) {
      updatePlan.mutate({ id: editingPlan.id, ...data });
    } else {
      createPlan.mutate(data);
    }
  };
  
  return (
    <AdminLayout title="Planes" description="Gestiona los planes de membresía">
      <div className="grid gap-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-md">
              <DialogHeader>
                <DialogTitle>{editingPlan ? "Editar Plan" : "Crear Nuevo Plan"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Plan</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Plan Mensual"
                    className="bg-secondary/50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descripción del plan..."
                    className="bg-secondary/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Precio</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="99.99"
                      className="bg-secondary/50"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duración (meses)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="1"
                      value={formData.durationMonths}
                      onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
                      className="bg-secondary/50"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="features">Características (una por línea)</Label>
                  <Textarea
                    id="features"
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                    placeholder="Acceso ilimitado&#10;Clases grupales&#10;Casillero incluido"
                    className="bg-secondary/50 min-h-[100px]"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive">Plan Activo</Label>
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full gold-gradient text-primary-foreground hover:opacity-90"
                  disabled={createPlan.isPending || updatePlan.isPending}
                >
                  {editingPlan ? "Actualizar Plan" : "Crear Plan"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {plans && plans.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Card key={plan.id} className="border-border/50 bg-card/50 backdrop-blur card-hover relative">
                {!plan.isActive && (
                  <Badge className="absolute top-3 right-3 bg-gray-500/20 text-gray-500">Inactivo</Badge>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-3xl font-bold gold-text">${plan.price}</span>
                    <span className="text-muted-foreground">
                      /{plan.durationMonths === 1 ? "mes" : `${plan.durationMonths} meses`}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {plan.description && (
                    <p className="text-sm text-muted-foreground text-center">{plan.description}</p>
                  )}
                  {plan.features && Array.isArray(plan.features) && (
                    <ul className="space-y-2">
                      {(plan.features as string[]).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-primary mt-0.5" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleEdit(plan)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay planes</h3>
              <p className="text-muted-foreground">
                Crea tu primer plan de membresía para comenzar
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

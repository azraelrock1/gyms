import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Settings, Building2, Clock, CreditCard } from "lucide-react";
import { useState, useEffect } from "react";

export default function AdminSettings() {
  const { data: gymSettings, refetch } = trpc.gym.getSettings.useQuery();
  
  const [formData, setFormData] = useState({
    gymName: "", logoUrl: "", address: "", phone: "", email: "",
    openingTime: "06:00", closingTime: "22:00", currency: "USD", timezone: "America/Mexico_City",
  });
  
  useEffect(() => {
    if (gymSettings) {
      setFormData({
        gymName: gymSettings.gymName || "", logoUrl: gymSettings.logoUrl || "",
        address: gymSettings.address || "", phone: gymSettings.phone || "", email: gymSettings.email || "",
        openingTime: gymSettings.openingTime || "06:00", closingTime: gymSettings.closingTime || "22:00",
        currency: gymSettings.currency || "USD", timezone: gymSettings.timezone || "America/Mexico_City",
      });
    }
  }, [gymSettings]);
  
  const updateSettings = trpc.gym.updateSettings.useMutation({
    onSuccess: () => { toast.success("Configuración guardada"); refetch(); },
    onError: (error: any) => toast.error(error.message),
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gymSettings?.id) {
      toast.error("No se encontró la configuración del gimnasio");
      return;
    }
    updateSettings.mutate({ id: gymSettings.id, ...formData });
  };
  
  return (
    <AdminLayout title="Configuración" description="Configura tu gimnasio">
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="general" className="data-[state=active]:gold-gradient data-[state=active]:text-primary-foreground">
            <Building2 className="w-4 h-4 mr-2" />General
          </TabsTrigger>
          <TabsTrigger value="hours" className="data-[state=active]:gold-gradient data-[state=active]:text-primary-foreground">
            <Clock className="w-4 h-4 mr-2" />Horarios
          </TabsTrigger>
          <TabsTrigger value="billing" className="data-[state=active]:gold-gradient data-[state=active]:text-primary-foreground">
            <CreditCard className="w-4 h-4 mr-2" />Facturación
          </TabsTrigger>
        </TabsList>
        
        <form onSubmit={handleSubmit}>
          <TabsContent value="general">
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Información General</CardTitle>
                <CardDescription>Configura la información básica de tu gimnasio</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre del Gimnasio</Label>
                    <Input value={formData.gymName} onChange={(e) => setFormData({ ...formData, gymName: e.target.value })} placeholder="Mi Gimnasio" className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>URL del Logo</Label>
                    <Input value={formData.logoUrl} onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })} placeholder="https://..." className="bg-secondary/50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Dirección</Label>
                  <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Calle, Ciudad, País" className="bg-secondary/50" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Teléfono</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+52 123 456 7890" className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="contacto@gym.com" className="bg-secondary/50" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="hours">
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Horarios de Operación</CardTitle>
                <CardDescription>Define los horarios de apertura y cierre</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hora de Apertura</Label>
                    <Input type="time" value={formData.openingTime} onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })} className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Hora de Cierre</Label>
                    <Input type="time" value={formData.closingTime} onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })} className="bg-secondary/50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Zona Horaria</Label>
                  <Input value={formData.timezone} onChange={(e) => setFormData({ ...formData, timezone: e.target.value })} placeholder="America/Mexico_City" className="bg-secondary/50" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="billing">
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Configuración de Facturación</CardTitle>
                <CardDescription>Configura las opciones de pago y moneda</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Moneda</Label>
                  <Input value={formData.currency} onChange={(e) => setFormData({ ...formData, currency: e.target.value })} placeholder="USD" className="bg-secondary/50" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Para configurar métodos de pago adicionales, contacta al soporte técnico.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <div className="flex justify-end mt-6">
            <Button type="submit" className="gold-gradient text-primary-foreground hover:opacity-90" disabled={updateSettings.isPending}>
              <Settings className="w-4 h-4 mr-2" />
              Guardar Configuración
            </Button>
          </div>
        </form>
      </Tabs>
    </AdminLayout>
  );
}

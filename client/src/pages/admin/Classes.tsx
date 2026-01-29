import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Calendar, Plus, Edit, Users, Clock } from "lucide-react";
import { useState } from "react";

export default function AdminClasses() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "", description: "", duration: "60", capacity: "20", isActive: true,
  });
  
  const { data: classes, refetch } = trpc.classes.getAll.useQuery({});
  
  const createClass = trpc.classes.create.useMutation({
    onSuccess: () => { toast.success("Clase creada"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const updateClass = trpc.classes.update.useMutation({
    onSuccess: () => { toast.success("Clase actualizada"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const resetForm = () => {
    setFormData({ name: "", description: "", duration: "60", capacity: "20", isActive: true });
    setEditingClass(null);
  };
  
  const handleEdit = (cls: any) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name, description: cls.description || "", duration: cls.duration.toString(),
      capacity: cls.capacity.toString(), isActive: cls.isActive,
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: formData.name, description: formData.description || undefined,
      duration: parseInt(formData.duration), capacity: parseInt(formData.capacity), isActive: formData.isActive,
    };
    if (editingClass) updateClass.mutate({ id: editingClass.id, ...data });
    else createClass.mutate(data);
  };
  
  return (
    <AdminLayout title="Clases" description="Gestiona las clases del gimnasio">
      <div className="grid gap-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />Nueva Clase
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>{editingClass ? "Editar Clase" : "Nueva Clase"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Ej: Yoga" className="bg-secondary/50" required />
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="bg-secondary/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Duración (min)</Label>
                    <Input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} className="bg-secondary/50" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Capacidad</Label>
                    <Input type="number" value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} className="bg-secondary/50" required />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Activa</Label>
                  <Switch checked={formData.isActive} onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })} />
                </div>
                <Button type="submit" className="w-full gold-gradient text-primary-foreground hover:opacity-90" disabled={createClass.isPending || updateClass.isPending}>
                  {editingClass ? "Actualizar" : "Crear"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {classes && classes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <Card key={cls.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-primary-foreground" />
                    </div>
                    {!cls.isActive && <Badge className="bg-gray-500/20 text-gray-500">Inactiva</Badge>}
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{cls.name}</h3>
                  {cls.description && <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{cls.description}</p>}
                  <div className="flex gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{cls.duration} min</span>
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" />{cls.capacity} lugares</span>
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => handleEdit(cls)}>
                    <Edit className="w-4 h-4 mr-2" />Editar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay clases</h3>
              <p className="text-muted-foreground">Crea tu primera clase para comenzar</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

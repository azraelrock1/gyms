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
import { UserCheck, Edit, Award, DollarSign } from "lucide-react";
import { useState } from "react";

export default function AdminInstructors() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<any>(null);
  const [formData, setFormData] = useState({
    specialties: "", bio: "", certifications: "", hourlyRate: "", isActive: true,
  });
  
  const { data: instructors, refetch } = trpc.instructors.getAll.useQuery();
  
  const updateInstructor = trpc.instructors.update.useMutation({
    onSuccess: () => { toast.success("Instructor actualizado"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error: any) => toast.error(error.message),
  });
  
  const resetForm = () => {
    setFormData({ specialties: "", bio: "", certifications: "", hourlyRate: "", isActive: true });
    setEditingInstructor(null);
  };
  
  const handleEdit = (instructor: any) => {
    setEditingInstructor(instructor);
    setFormData({
      specialties: instructor.specialties?.join(", ") || "", bio: instructor.bio || "",
      certifications: instructor.certifications?.join(", ") || "", hourlyRate: instructor.hourlyRate || "", isActive: instructor.isActive,
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInstructor) return;
    const data = {
      id: editingInstructor.id,
      specialties: formData.specialties.split(",").map(s => s.trim()).filter(Boolean),
      bio: formData.bio || undefined,
      certifications: formData.certifications.split(",").map(s => s.trim()).filter(Boolean),
      hourlyRate: formData.hourlyRate || undefined,
      isActive: formData.isActive,
    };
    updateInstructor.mutate(data);
  };
  
  return (
    <AdminLayout title="Instructores" description="Gestiona los instructores del gimnasio">
      <div className="grid gap-6">
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Instructor</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Especialidades (separadas por coma)</Label>
                <Input value={formData.specialties} onChange={(e) => setFormData({ ...formData, specialties: e.target.value })} placeholder="Yoga, Pilates, CrossFit" className="bg-secondary/50" />
              </div>
              <div className="space-y-2">
                <Label>Biografía</Label>
                <Textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} className="bg-secondary/50" />
              </div>
              <div className="space-y-2">
                <Label>Certificaciones (separadas por coma)</Label>
                <Input value={formData.certifications} onChange={(e) => setFormData({ ...formData, certifications: e.target.value })} className="bg-secondary/50" />
              </div>
              <div className="space-y-2">
                <Label>Tarifa por hora</Label>
                <Input type="number" step="0.01" value={formData.hourlyRate} onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })} className="bg-secondary/50" />
              </div>
              <div className="flex items-center justify-between">
                <Label>Activo</Label>
                <Switch checked={formData.isActive} onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })} />
              </div>
              <Button type="submit" className="w-full gold-gradient text-primary-foreground hover:opacity-90" disabled={updateInstructor.isPending}>
                Actualizar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <p className="text-sm text-blue-400">
            Para agregar nuevos instructores, ve a la sección de Miembros y cambia el rol del usuario a "instructor".
          </p>
        </div>
        
        {instructors && instructors.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {instructors.map((instructor: any) => (
              <Card key={instructor.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-14 h-14 rounded-xl gold-gradient flex items-center justify-center">
                      <span className="text-xl font-bold text-primary-foreground">I</span>
                    </div>
                    {!instructor.isActive && <Badge className="bg-gray-500/20 text-gray-500">Inactivo</Badge>}
                  </div>
                  <h3 className="font-semibold text-lg mb-1">Instructor #{instructor.id}</h3>
                  {instructor.specialties && instructor.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {instructor.specialties.slice(0, 3).map((s: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                      ))}
                    </div>
                  )}
                  {instructor.bio && <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{instructor.bio}</p>}
                  <div className="flex gap-4 text-sm text-muted-foreground mb-4">
                    {instructor.certifications && instructor.certifications.length > 0 && (
                      <span className="flex items-center gap-1"><Award className="w-4 h-4" />{instructor.certifications.length} cert.</span>
                    )}
                    {instructor.hourlyRate && (
                      <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" />${instructor.hourlyRate}/hr</span>
                    )}
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => handleEdit(instructor)}>
                    <Edit className="w-4 h-4 mr-2" />Editar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <UserCheck className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay instructores</h3>
              <p className="text-muted-foreground">Cambia el rol de un usuario a "instructor" para agregarlo aquí</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Clock, Plus, Edit, Calendar, MapPin } from "lucide-react";
import { useState } from "react";

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default function AdminSchedules() {
  const [selectedDay, setSelectedDay] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [formData, setFormData] = useState({
    classId: "", instructorId: "", dayOfWeek: "1", startTime: "09:00", endTime: "10:00", room: "",
  });
  
  const { data: schedules, refetch } = trpc.schedules.getByDay.useQuery({ dayOfWeek: selectedDay });
  const { data: classes } = trpc.classes.getAll.useQuery({});
  const { data: instructors } = trpc.instructors.getAll.useQuery();
  
  const createSchedule = trpc.schedules.create.useMutation({
    onSuccess: () => { toast.success("Horario creado"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const updateSchedule = trpc.schedules.update.useMutation({
    onSuccess: () => { toast.success("Horario actualizado"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const resetForm = () => {
    setFormData({ classId: "", instructorId: "", dayOfWeek: selectedDay.toString(), startTime: "09:00", endTime: "10:00", room: "" });
    setEditingSchedule(null);
  };
  
  const handleEdit = (item: any) => {
    setEditingSchedule(item.schedule);
    setFormData({
      classId: item.schedule.classId.toString(), instructorId: item.schedule.instructorId?.toString() || "",
      dayOfWeek: item.schedule.dayOfWeek.toString(), startTime: item.schedule.startTime, endTime: item.schedule.endTime,
      room: item.schedule.room || "",
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      classId: parseInt(formData.classId), instructorId: formData.instructorId ? parseInt(formData.instructorId) : undefined,
      dayOfWeek: parseInt(formData.dayOfWeek), startTime: formData.startTime, endTime: formData.endTime,
      room: formData.room || undefined,
    };
    if (editingSchedule) updateSchedule.mutate({ id: editingSchedule.id, ...data });
    else createSchedule.mutate(data);
  };
  
  return (
    <AdminLayout title="Horarios" description="Gestiona los horarios de las clases">
      <div className="grid gap-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <Tabs value={selectedDay.toString()} onValueChange={(v) => setSelectedDay(parseInt(v))}>
                <TabsList className="grid grid-cols-7 bg-secondary/50">
                  {DAYS.map((day, i) => (
                    <TabsTrigger key={i} value={i.toString()} className="data-[state=active]:gold-gradient data-[state=active]:text-primary-foreground">
                      <span className="hidden sm:inline">{day.slice(0, 3)}</span>
                      <span className="sm:hidden">{day.charAt(0)}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                    <Plus className="w-4 h-4 mr-2" />Nuevo Horario
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle>{editingSchedule ? "Editar Horario" : "Nuevo Horario"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Clase</Label>
                      <Select value={formData.classId} onValueChange={(v) => setFormData({ ...formData, classId: v })}>
                        <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Seleccionar clase" /></SelectTrigger>
                        <SelectContent>
                          {classes?.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Instructor</Label>
                      <Select value={formData.instructorId} onValueChange={(v) => setFormData({ ...formData, instructorId: v })}>
                        <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Seleccionar instructor" /></SelectTrigger>
                        <SelectContent>
                          {instructors?.map((i: any) => <SelectItem key={i.id} value={i.id.toString()}>{i.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Día</Label>
                      <Select value={formData.dayOfWeek} onValueChange={(v) => setFormData({ ...formData, dayOfWeek: v })}>
                        <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {DAYS.map((d, i) => <SelectItem key={i} value={i.toString()}>{d}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Hora Inicio</Label>
                        <Input type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="bg-secondary/50" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Hora Fin</Label>
                        <Input type="time" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className="bg-secondary/50" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Sala</Label>
                      <Input value={formData.room} onChange={(e) => setFormData({ ...formData, room: e.target.value })} placeholder="Ej: Sala A" className="bg-secondary/50" />
                    </div>
                    <Button type="submit" className="w-full gold-gradient text-primary-foreground hover:opacity-90" disabled={createSchedule.isPending || updateSchedule.isPending}>
                      {editingSchedule ? "Actualizar" : "Crear"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">{DAYS[selectedDay]}</h2>
          {schedules && schedules.length > 0 ? (
            <div className="grid gap-4">
              {schedules.map((item) => (
                <Card key={item.schedule.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl gold-gradient flex items-center justify-center">
                          <Calendar className="w-7 h-7 text-primary-foreground" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{item.class?.name}</h3>
                          {item.instructor && <p className="text-muted-foreground">Instructor ID: {item.instructor.userId}</p>}
                          <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{item.schedule.startTime} - {item.schedule.endTime}</span>
                            {item.schedule.room && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{item.schedule.room}</span>}
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(item)}><Edit className="w-4 h-4 mr-2" />Editar</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardContent className="p-12 text-center">
                <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay horarios</h3>
                <p className="text-muted-foreground">No hay clases programadas para este día</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

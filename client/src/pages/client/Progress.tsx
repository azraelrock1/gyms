import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  TrendingUp, 
  Plus,
  Scale,
  Activity,
  Target
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function ClientProgress() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    weight: "",
    bodyFat: "",
    muscleMass: "",
    notes: "",
  });
  
  const { data: progress, refetch } = trpc.progress.getMy.useQuery();
  
  const createProgress = trpc.progress.create.useMutation({
    onSuccess: () => {
      toast.success("Progreso registrado");
      setIsDialogOpen(false);
      setFormData({ weight: "", bodyFat: "", muscleMass: "", notes: "" });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProgress.mutate({
      date: new Date(),
      weight: formData.weight || undefined,
      bodyFat: formData.bodyFat || undefined,
      muscleMass: formData.muscleMass || undefined,
      notes: formData.notes || undefined,
    });
  };
  
  const chartData = progress?.slice(0, 30).reverse().map(p => ({
    date: format(new Date(p.date), "d MMM", { locale: es }),
    peso: p.weight ? parseFloat(p.weight) : null,
    grasa: p.bodyFat ? parseFloat(p.bodyFat) : null,
    musculo: p.muscleMass ? parseFloat(p.muscleMass) : null,
  })) || [];
  
  const latestProgress = progress?.[0];
  const previousProgress = progress?.[1];
  
  const getChange = (current: string | null, previous: string | null) => {
    if (!current || !previous) return null;
    return (parseFloat(current) - parseFloat(previous)).toFixed(1);
  };
  
  return (
    <ClientLayout title="Mi Progreso" description="Registra y visualiza tu evolución física">
      <div className="grid gap-6">
        {/* Quick Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Peso Actual</p>
                  <p className="text-2xl font-bold mt-1">
                    {latestProgress?.weight ? `${latestProgress.weight} kg` : "—"}
                  </p>
                  {previousProgress?.weight && latestProgress?.weight && (
                    <p className={`text-sm ${parseFloat(getChange(latestProgress.weight, previousProgress.weight) || "0") < 0 ? "text-green-500" : "text-red-500"}`}>
                      {getChange(latestProgress.weight, previousProgress.weight)} kg
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Scale className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Grasa Corporal</p>
                  <p className="text-2xl font-bold mt-1">
                    {latestProgress?.bodyFat ? `${latestProgress.bodyFat}%` : "—"}
                  </p>
                  {previousProgress?.bodyFat && latestProgress?.bodyFat && (
                    <p className={`text-sm ${parseFloat(getChange(latestProgress.bodyFat, previousProgress.bodyFat) || "0") < 0 ? "text-green-500" : "text-red-500"}`}>
                      {getChange(latestProgress.bodyFat, previousProgress.bodyFat)}%
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Masa Muscular</p>
                  <p className="text-2xl font-bold mt-1">
                    {latestProgress?.muscleMass ? `${latestProgress.muscleMass} kg` : "—"}
                  </p>
                  {previousProgress?.muscleMass && latestProgress?.muscleMass && (
                    <p className={`text-sm ${parseFloat(getChange(latestProgress.muscleMass, previousProgress.muscleMass) || "0") > 0 ? "text-green-500" : "text-red-500"}`}>
                      +{getChange(latestProgress.muscleMass, previousProgress.muscleMass)} kg
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Add Progress Button */}
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />
                Registrar Progreso
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Registrar Nuevo Progreso</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Peso (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.1"
                      placeholder="70.5"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bodyFat">Grasa Corporal (%)</Label>
                    <Input
                      id="bodyFat"
                      type="number"
                      step="0.1"
                      placeholder="15.0"
                      value={formData.bodyFat}
                      onChange={(e) => setFormData({ ...formData, bodyFat: e.target.value })}
                      className="bg-secondary/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="muscleMass">Masa Muscular (kg)</Label>
                  <Input
                    id="muscleMass"
                    type="number"
                    step="0.1"
                    placeholder="35.0"
                    value={formData.muscleMass}
                    onChange={(e) => setFormData({ ...formData, muscleMass: e.target.value })}
                    className="bg-secondary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas</Label>
                  <Textarea
                    id="notes"
                    placeholder="Observaciones adicionales..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="bg-secondary/50"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full gold-gradient text-primary-foreground hover:opacity-90"
                  disabled={createProgress.isPending}
                >
                  {createProgress.isPending ? "Guardando..." : "Guardar Progreso"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Progress Chart */}
        {chartData.length > 0 && (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Evolución del Peso</CardTitle>
              <CardDescription>Últimos 30 registros</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="peso" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))" }}
                      name="Peso (kg)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Progress History */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Historial de Progreso</CardTitle>
            <CardDescription>Tus registros anteriores</CardDescription>
          </CardHeader>
          <CardContent>
            {progress && progress.length > 0 ? (
              <div className="space-y-3">
                {progress.slice(0, 10).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {format(new Date(p.date), "d 'de' MMMM, yyyy", { locale: es })}
                        </p>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          {p.weight && <span>Peso: {p.weight} kg</span>}
                          {p.bodyFat && <span>Grasa: {p.bodyFat}%</span>}
                          {p.muscleMass && <span>Músculo: {p.muscleMass} kg</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No hay registros de progreso</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  );
}

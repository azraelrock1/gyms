import ClientLayout from "@/components/ClientLayout";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Mail,
  Phone,
  Calendar,
  Shield
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function ClientProfile() {
  const { user } = useAuth();
  
  return (
    <ClientLayout title="Mi Perfil" description="Gestiona tu información personal">
      <div className="grid gap-6 max-w-2xl">
        {/* Profile Header */}
        <Card className="border-border/50 bg-card/50 backdrop-blur overflow-hidden">
          <div className="h-24 gold-gradient" />
          <CardContent className="relative pt-0">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12">
              <Avatar className="w-24 h-24 border-4 border-card">
                <AvatarImage src={user?.avatarUrl || undefined} />
                <AvatarFallback className="text-2xl bg-primary/20 text-primary">
                  {user?.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-left pb-2">
                <h2 className="text-2xl font-bold">{user?.name || "Usuario"}</h2>
                <p className="text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Profile Info */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Información Personal</CardTitle>
            <CardDescription>Tu información de cuenta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nombre</p>
                  <p className="font-medium">{user?.name || "No especificado"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user?.email || "No especificado"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Teléfono</p>
                  <p className="font-medium">{user?.phone || "No especificado"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Miembro desde</p>
                  <p className="font-medium">
                    {user?.createdAt 
                      ? format(new Date(user.createdAt), "d 'de' MMMM, yyyy", { locale: es })
                      : "No especificado"
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rol</p>
                  <p className="font-medium capitalize">{user?.role || "Usuario"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Emergency Contact */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>Contacto de Emergencia</CardTitle>
            <CardDescription>Información de contacto en caso de emergencia</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre del Contacto</Label>
                <Input 
                  placeholder="Nombre completo"
                  defaultValue={user?.emergencyContact || ""}
                  className="bg-secondary/50"
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label>Teléfono de Emergencia</Label>
                <Input 
                  placeholder="Número de teléfono"
                  defaultValue={user?.emergencyPhone || ""}
                  className="bg-secondary/50"
                  disabled
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Para actualizar tu información de contacto de emergencia, por favor contacta a la administración del gimnasio.
            </p>
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  );
}

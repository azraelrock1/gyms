import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Search,
  Mail,
  Phone,
  Calendar
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";

export default function AdminMembers() {
  const [search, setSearch] = useState("");
  const { data: members } = trpc.users.getAll.useQuery();
  
  const filteredMembers = members?.filter((m: any) => 
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );
  
  return (
    <AdminLayout title="Miembros" description="Gestiona los miembros del gimnasio">
      <div className="grid gap-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar miembros..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border/50"
                />
              </div>
              <Badge variant="outline" className="self-center">
                {filteredMembers?.length || 0} miembros
              </Badge>
            </div>
          </CardContent>
        </Card>
        
        {filteredMembers && filteredMembers.length > 0 ? (
          <div className="grid gap-4">
            {filteredMembers.map((member: any) => (
              <Card key={member.id} className="border-border/50 bg-card/50 backdrop-blur card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl gold-gradient flex items-center justify-center">
                        <span className="text-xl font-bold text-primary-foreground">
                          {member.name?.charAt(0) || "U"}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{member.name || "Sin nombre"}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                          {member.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              {member.email}
                            </span>
                          )}
                          {member.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-4 h-4" />
                              {member.phone}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Desde {format(new Date(member.createdAt), "MMM yyyy", { locale: es })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={member.role === "admin" ? "gold-gradient text-primary-foreground" : "bg-blue-500/20 text-blue-500"}>
                          {member.role === "admin" ? "Admin" : "Usuario"}
                        </Badge>
                      <Button variant="outline" size="sm">Ver Perfil</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay miembros</h3>
              <p className="text-muted-foreground">
                {search ? "No se encontraron miembros que coincidan con tu búsqueda" : "Los miembros aparecerán aquí cuando se registren"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

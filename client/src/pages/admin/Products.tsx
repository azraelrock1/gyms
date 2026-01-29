import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ShoppingBag, Plus, Edit, Package, Star } from "lucide-react";
import { useState } from "react";

export default function AdminProducts() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "", description: "", price: "", comparePrice: "", sku: "", stock: "0", categoryId: "", imageUrl: "", isActive: true, isFeatured: false,
  });
  
  const { data: products, refetch } = trpc.products.getAll.useQuery({});
  const { data: categories } = trpc.categories.getAll.useQuery();
  
  const createProduct = trpc.products.create.useMutation({
    onSuccess: () => { toast.success("Producto creado"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const updateProduct = trpc.products.update.useMutation({
    onSuccess: () => { toast.success("Producto actualizado"); setIsDialogOpen(false); resetForm(); refetch(); },
    onError: (error) => toast.error(error.message),
  });
  
  const resetForm = () => {
    setFormData({ name: "", description: "", price: "", comparePrice: "", sku: "", stock: "0", categoryId: "", imageUrl: "", isActive: true, isFeatured: false });
    setEditingProduct(null);
  };
  
  const handleEdit = (item: any) => {
    setEditingProduct(item.product);
    setFormData({
      name: item.product.name, description: item.product.description || "", price: item.product.price,
      comparePrice: item.product.comparePrice || "", sku: item.product.sku || "", stock: item.product.stock.toString(),
      categoryId: item.product.categoryId?.toString() || "", imageUrl: item.product.imageUrl || "",
      isActive: item.product.isActive, isFeatured: item.product.isFeatured,
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: formData.name, description: formData.description || undefined, price: formData.price,
      comparePrice: formData.comparePrice || undefined, sku: formData.sku || undefined, stock: parseInt(formData.stock),
      categoryId: formData.categoryId ? parseInt(formData.categoryId) : undefined, imageUrl: formData.imageUrl || undefined,
      isActive: formData.isActive, isFeatured: formData.isFeatured,
    };
    if (editingProduct) updateProduct.mutate({ id: editingProduct.id, ...data });
    else createProduct.mutate(data);
  };
  
  return (
    <AdminLayout title="Productos" description="Gestiona los productos de la tienda">
      <div className="grid gap-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gold-gradient text-primary-foreground hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />Nuevo Producto
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nombre del producto" className="bg-secondary/50" required />
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="bg-secondary/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Precio</Label>
                    <Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="bg-secondary/50" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Precio Comparación</Label>
                    <Input type="number" step="0.01" value={formData.comparePrice} onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })} className="bg-secondary/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SKU</Label>
                    <Input value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock</Label>
                    <Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} className="bg-secondary/50" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Select value={formData.categoryId} onValueChange={(v) => setFormData({ ...formData, categoryId: v })}>
                    <SelectTrigger className="bg-secondary/50"><SelectValue placeholder="Seleccionar categoría" /></SelectTrigger>
                    <SelectContent>
                      {categories?.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>URL de Imagen</Label>
                  <Input value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} placeholder="https://..." className="bg-secondary/50" />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Activo</Label>
                  <Switch checked={formData.isActive} onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Destacado</Label>
                  <Switch checked={formData.isFeatured} onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })} />
                </div>
                <Button type="submit" className="w-full gold-gradient text-primary-foreground hover:opacity-90" disabled={createProduct.isPending || updateProduct.isPending}>
                  {editingProduct ? "Actualizar" : "Crear"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {products && products.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((item) => (
              <Card key={item.product.id} className="border-border/50 bg-card/50 backdrop-blur card-hover overflow-hidden">
                <div className="aspect-square relative bg-secondary/50">
                  {item.product.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Package className="w-16 h-16 text-muted-foreground" /></div>
                  )}
                  {item.product.isFeatured && (
                    <Badge className="absolute top-3 left-3 gold-gradient text-primary-foreground"><Star className="w-3 h-3 mr-1" />Destacado</Badge>
                  )}
                  {!item.product.isActive && (
                    <Badge className="absolute top-3 right-3 bg-gray-500/20 text-gray-500">Inactivo</Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold line-clamp-1">{item.product.name}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold gold-text">${item.product.price}</span>
                    <Badge variant="outline">Stock: {item.product.stock}</Badge>
                  </div>
                  <Button variant="outline" className="w-full mt-4" onClick={() => handleEdit(item)}>
                    <Edit className="w-4 h-4 mr-2" />Editar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay productos</h3>
              <p className="text-muted-foreground">Agrega tu primer producto para comenzar</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

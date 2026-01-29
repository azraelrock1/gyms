import ClientLayout from "@/components/ClientLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { 
  ShoppingBag, 
  ShoppingCart,
  Search,
  Star,
  Package
} from "lucide-react";
import { useState } from "react";

export default function ClientShop() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  
  const { data: products } = trpc.products.getAll.useQuery({ activeOnly: true });
  const { data: categories } = trpc.categories.getAll.useQuery();
  
  const addToCart = trpc.cart.add.useMutation({
    onSuccess: () => {
      toast.success("Producto agregado al carrito");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const filteredProducts = products?.filter(item => {
    const matchesSearch = item.product.name.toLowerCase().includes(search.toLowerCase()) ||
      item.product.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || item.product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  
  return (
    <ClientLayout title="Tienda" description="Explora nuestra selección de productos fitness">
      <div className="grid gap-6">
        {/* Search and Filters */}
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar productos..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border/50"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedCategory === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className={selectedCategory === null ? "gold-gradient text-primary-foreground" : ""}
                >
                  Todos
                </Button>
                {categories?.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={selectedCategory === cat.id ? "gold-gradient text-primary-foreground" : ""}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Products Grid */}
        {filteredProducts && filteredProducts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((item) => (
              <Card key={item.product.id} className="border-border/50 bg-card/50 backdrop-blur card-hover overflow-hidden group">
                <div className="aspect-square relative bg-secondary/50">
                  {item.product.imageUrl ? (
                    <img 
                      src={item.product.imageUrl} 
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-muted-foreground" />
                    </div>
                  )}
                  {item.product.isFeatured && (
                    <Badge className="absolute top-3 left-3 gold-gradient text-primary-foreground">
                      <Star className="w-3 h-3 mr-1" />
                      Destacado
                    </Badge>
                  )}
                  {item.product.stock <= 0 && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                      <Badge variant="destructive">Agotado</Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="mb-2">
                    {item.category && (
                      <Badge variant="outline" className="text-xs mb-2">
                        {item.category.name}
                      </Badge>
                    )}
                    <h3 className="font-semibold line-clamp-1">{item.product.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                      {item.product.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div>
                      <span className="text-xl font-bold gold-text">${item.product.price}</span>
                      {item.product.comparePrice && (
                        <span className="text-sm text-muted-foreground line-through ml-2">
                          ${item.product.comparePrice}
                        </span>
                      )}
                    </div>
                    <Button 
                      size="sm"
                      className="gold-gradient text-primary-foreground hover:opacity-90"
                      disabled={item.product.stock <= 0 || addToCart.isPending}
                      onClick={() => addToCart.mutate({ productId: item.product.id, quantity: 1 })}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay productos disponibles</h3>
              <p className="text-muted-foreground">
                {search ? "No se encontraron productos que coincidan con tu búsqueda" : "Pronto agregaremos productos a nuestra tienda"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </ClientLayout>
  );
}

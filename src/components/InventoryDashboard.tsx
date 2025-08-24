import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, Calendar, Package, Plus, Search, Filter, TrendingUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  expiryDate: string;
  description?: string;
  batchNumber?: string;
}

const initialProducts: Product[] = [
  {
    id: "1",
    name: "Leite Integral",
    category: "Laticínios",
    quantity: 25,
    expiryDate: "2024-08-27",
    description: "Leite integral pasteurizado",
    batchNumber: "LT2024081"
  },
  {
    id: "2", 
    name: "Pão de Forma",
    category: "Padaria",
    quantity: 8,
    expiryDate: "2024-08-26",
    description: "Pão de forma integral",
    batchNumber: "PF2024082"
  },
  {
    id: "3",
    name: "Iogurte Natural",
    category: "Laticínios", 
    quantity: 45,
    expiryDate: "2024-09-15",
    description: "Iogurte natural sem açúcar",
    batchNumber: "IG2024091"
  },
  {
    id: "4",
    name: "Tomate",
    category: "Hortifruti",
    quantity: 12,
    expiryDate: "2024-08-25",
    description: "Tomate salada premium",
    batchNumber: "TM2024081"
  }
];

export function InventoryDashboard() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({});

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'expired';
    if (diffDays <= 3) return 'critical';
    if (diffDays <= 7) return 'warning';
    return 'good';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'expired': return 'bg-gradient-danger shadow-danger border-danger';
      case 'critical': return 'bg-gradient-danger shadow-danger border-danger';
      case 'warning': return 'bg-gradient-warning shadow-alert border-warning';
      case 'good': return 'bg-gradient-success shadow-success border-success';
      default: return 'bg-card';
    }
  };

  const getStatusBadge = (status: string, days: number) => {
    switch (status) {
      case 'expired': return <Badge variant="destructive">Vencido</Badge>;
      case 'critical': return <Badge variant="destructive">{days} dia{days !== 1 ? 's' : ''}</Badge>;
      case 'warning': return <Badge className="bg-warning text-warning-foreground">{days} dias</Badge>;
      case 'good': return <Badge className="bg-success text-success-foreground">{days}+ dias</Badge>;
      default: return null;
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "" || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const stats = useMemo(() => {
    const total = products.length;
    const expired = products.filter(p => getExpiryStatus(p.expiryDate) === 'expired').length;
    const critical = products.filter(p => getExpiryStatus(p.expiryDate) === 'critical').length;
    const warning = products.filter(p => getExpiryStatus(p.expiryDate) === 'warning').length;
    
    return { total, expired, critical, warning, good: total - expired - critical - warning };
  }, [products]);

  const categories = [...new Set(products.map(p => p.category))];

  const handleAddProduct = () => {
    if (newProduct.name && newProduct.category && newProduct.quantity && newProduct.expiryDate) {
      const product: Product = {
        id: Math.random().toString(36).substr(2, 9),
        name: newProduct.name,
        category: newProduct.category,
        quantity: Number(newProduct.quantity),
        expiryDate: newProduct.expiryDate,
        description: newProduct.description || "",
        batchNumber: newProduct.batchNumber || ""
      };
      setProducts([...products, product]);
      setNewProduct({});
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sistema de Estoque</h1>
            <p className="text-muted-foreground">Controle de validade e gestão de produtos</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary shadow-lg">
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Produto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Novo Produto</DialogTitle>
                <DialogDescription>
                  Adicione um novo produto ao estoque
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nome do Produto</Label>
                  <Input
                    id="name"
                    value={newProduct.name || ""}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    placeholder="Ex: Leite Integral"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Input
                    id="category"
                    value={newProduct.category || ""}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    placeholder="Ex: Laticínios"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="quantity">Quantidade</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newProduct.quantity || ""}
                    onChange={(e) => setNewProduct({...newProduct, quantity: Number(e.target.value)})}
                    placeholder="Ex: 25"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="expiryDate">Data de Validade</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={newProduct.expiryDate || ""}
                    onChange={(e) => setNewProduct({...newProduct, expiryDate: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="batchNumber">Lote (Opcional)</Label>
                  <Input
                    id="batchNumber"
                    value={newProduct.batchNumber || ""}
                    onChange={(e) => setNewProduct({...newProduct, batchNumber: e.target.value})}
                    placeholder="Ex: LT2024081"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Descrição (Opcional)</Label>
                  <Textarea
                    id="description"
                    value={newProduct.description || ""}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    placeholder="Descrição do produto..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddProduct} className="bg-gradient-primary">
                  Adicionar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-l-4 border-l-danger">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vencidos/Críticos</CardTitle>
              <AlertTriangle className="h-4 w-4 text-danger" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-danger">{stats.expired + stats.critical}</div>
              <p className="text-xs text-muted-foreground">
                Requer atenção imediata
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card border-l-4 border-l-warning">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vencendo em Breve</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">{stats.warning}</div>
              <p className="text-xs text-muted-foreground">
                Até 7 dias
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card border-l-4 border-l-success">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Em Bom Estado</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{stats.good}</div>
              <p className="text-xs text-muted-foreground">
                Mais de 7 dias
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search" className="sr-only">Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Buscar produtos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="md:w-48">
                <Label htmlFor="category" className="sr-only">Categoria</Label>
                <select
                  id="category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Todas as categorias</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const status = getExpiryStatus(product.expiryDate);
            const expiryDate = new Date(product.expiryDate);
            const today = new Date();
            const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            
            return (
              <Card key={product.id} className={cn("shadow-card transition-all hover:scale-105", getStatusColor(status))}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg text-white">{product.name}</CardTitle>
                      <CardDescription className="text-white/80">{product.category}</CardDescription>
                    </div>
                    {getStatusBadge(status, Math.abs(daysUntilExpiry))}
                  </div>
                </CardHeader>
                <CardContent className="text-white/90">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Quantidade:</span>
                      <span className="font-semibold">{product.quantity}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Validade:</span>
                      <span className="font-semibold flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(product.expiryDate).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    {product.batchNumber && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Lote:</span>
                        <span className="font-semibold">{product.batchNumber}</span>
                      </div>
                    )}
                    {product.description && (
                      <p className="text-sm text-white/70 mt-3">{product.description}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
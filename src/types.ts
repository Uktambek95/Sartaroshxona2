export interface Material {
  id: number;
  category: string;
  name: string;
  unit: string;
  min_price: number;
  max_price: number;
  avg_price: number;
  recommendation: string;
  alternative: string;
  icon: string;
}

export interface CartItem {
  material: Material;
  quantity: number;
}

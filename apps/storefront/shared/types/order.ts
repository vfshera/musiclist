export interface StorefrontOrderItem {
  id: string;
  title: string;
  product_title?: string | null;
  product_handle?: string | null;
  product_type?: string | null;
  variant_title?: string | null;
  thumbnail?: string | null;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface StorefrontOrder {
  id: string;
  display_id: number;
  status: string;
  email: string;
  currency_code: string;
  created_at: string;
  subtotal: number;
  shipping_total: number;
  tax_total: number;
  total: number;
  items: StorefrontOrderItem[];
}

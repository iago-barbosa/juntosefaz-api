export type Material = "PLA" | "PETG" | "Resina";

export type Product = {
  id: number;
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
  material: Material;
  color: string | null;
  active: boolean;
  created_at: Date;
};

export type CatalogProduct = Omit<Product, "active" | "created_at">;

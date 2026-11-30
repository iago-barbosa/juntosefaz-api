import { pool } from "./../config/database";
import type { CatalogProduct } from "../types/product";

export async function findAllAvailable(): Promise<CatalogProduct[]> {
  const { rows } = await pool.query<CatalogProduct>(
    "SELECT id, name, description, price_cents, image_url, material, color FROM products WHERE active = true ORDER BY name",
  );
  return rows;
}

export async function findById(
  id: number,
): Promise<CatalogProduct | undefined> {
  const { rows } = await pool.query<CatalogProduct>(
    "SELECT id, name, description, price_cents, image_url, material, color FROM products WHERE id = $1 AND active = true",
    [id],
  );
  return rows[0];
}

export async function findActiveByIds(
  ids: number[],
): Promise<CatalogProduct[]> {
  const { rows } = await pool.query<CatalogProduct>(
    "SELECT id, name, description, price_cents, image_url, material, color FROM products WHERE id = ANY($1) AND active = true",
    [ids],
  );
  return rows;
}

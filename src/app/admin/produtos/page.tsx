import { createClient } from "@/lib/supabase/server";
import { ProdutosClient, type ProductData, type CategoryOption } from "./ProdutosClient";

export default async function AdminProdutosPage() {
  let products: ProductData[] = [];
  let categories: CategoryOption[] = [];

  try {
    const supabase = await createClient();

    // Buscar produtos com imagens
    const { data: productsRaw } = await supabase
      .from("products")
      .select(
        "id, name, description, brand, sku, barcode, price, price_max, stock, category_id, subcategory_id, is_active, product_type, product_images(url, is_primary, position)"
      )
      .order("created_at", { ascending: false });

    // Buscar categorias com subcategorias
    const { data: categoriesRaw } = await supabase
      .from("categories")
      .select("id, name, subcategories(id, name)")
      .order("name", { ascending: true });

    // Montar mapa de categorias/subcategorias para lookup
    type SubcategoryRow = { id: string; name: string };
    type CategoryRow = {
      id: string;
      name: string;
      subcategories: SubcategoryRow[];
    };

    const catMap = new Map<string, { name: string; subs: Map<string, string> }>();
    for (const c of (categoriesRaw ?? []) as CategoryRow[]) {
      const subs = new Map<string, string>();
      for (const s of c.subcategories ?? []) {
        subs.set(s.id, s.name);
      }
      catMap.set(c.id, { name: c.name, subs });
    }

    // Normalizar produtos
    type ImageRow = { url: string; is_primary: boolean; position: number };
    type ProductRow = {
      id: string;
      name: string;
      description: string | null;
      brand: string | null;
      sku: string | null;
      barcode: string | null;
      price: number;
      price_max: number | null;
      stock: number;
      category_id: string | null;
      subcategory_id: string | null;
      is_active: boolean;
      product_type: string | null;
      product_images: ImageRow[];
    };

    products = ((productsRaw ?? []) as ProductRow[]).map((p) => {
      const sortedImgs = [...(p.product_images ?? [])].sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return a.position - b.position;
      }).slice(0, 3);

      const catEntry = p.category_id ? catMap.get(p.category_id) : undefined;
      const subcategoryName =
        catEntry && p.subcategory_id
          ? catEntry.subs.get(p.subcategory_id) ?? null
          : null;

      return {
        id: p.id,
        name: p.name,
        description: p.description,
        brand: p.brand,
        sku: p.sku,
        barcode: p.barcode,
        price: p.price,
        price_max: p.price_max ?? null,
        stock: p.stock,
        category_id: p.category_id,
        subcategory_id: p.subcategory_id,
        is_active: p.is_active,
        product_type: (p.product_type === "service" ? "service" : "product") as "product" | "service",
        primary_image_url: sortedImgs[0]?.url ?? null,
        images: sortedImgs.map(i => ({ url: i.url, position: i.position, is_primary: i.is_primary })),
        category_name: catEntry?.name ?? null,
        subcategory_name: subcategoryName,
      };
    });

    categories = ((categoriesRaw ?? []) as CategoryRow[]).map((c) => ({
      id: c.id,
      name: c.name,
      subcategories: c.subcategories ?? [],
    }));
  } catch {
    // Migration não aplicada ou banco indisponível — renderiza estado vazio
  }

  return <ProdutosClient products={products} categories={categories} />;
}

import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/productUtils";
import { Product } from "@/types";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { X } from "lucide-react";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function ShopPage({
    searchParams,
}: {
    searchParams: SearchParams
}) {
    const products: Product[] = getProducts();
    const resolvedSearchParams = await searchParams
    const query = typeof resolvedSearchParams.q === 'string' ? resolvedSearchParams.q : '';
    const gender = typeof resolvedSearchParams.gender === 'string' ? resolvedSearchParams.gender : '';

    // Basic filtering logic
    const filteredProducts = products.filter(p => {
        // Filter by Search Query
        if (query) {
            const matchesName = p.name.toLowerCase().includes(query.toLowerCase());
            const matchesCategory = p.category.toLowerCase().includes(query.toLowerCase());
            if (!matchesName && !matchesCategory) return false;
        }

        // Filter by Gender
        if (gender) {
            // Normalize to handle case sensitivity if needed, but strict equal is fine for generated links
            // Check if product has gender field (older items might not, but we just updated json)
            // We cast to any to access the new 'gender' property if TS complains, 
            // or we should update types. For now, treating as known field via JSON import
            if (p.gender !== gender) return false;
        }

        return true;
    });

    return (
        <div className="container mx-auto px-4 md:px-6 py-10">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {query ? `Search Results for "${query}"` : gender ? `${gender}'s Collection` : "Shop All"}
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        {filteredProducts.length} items found.
                    </p>
                </div>
                {(query || gender) && (
                    <Link href="/shop">
                        <Button variant="ghost" size="sm">
                            <X className="mr-2 h-4 w-4" /> Clear Filters
                        </Button>
                    </Link>
                )}
            </div>

            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="py-20 text-center">
                    <p className="text-xl text-gray-500">No products found matching your criteria.</p>
                    <Link href="/shop" className="mt-4 inline-block text-primary hover:underline">
                        View full collection
                    </Link>
                </div>
            )}
        </div>
    );
}

"use client";

import { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useParams } from "next/navigation";
import Image from "next/image";

// To keep it simple and fast, I will fetch data from API (since JSON is static) or just import json.
// But importing JSON directly in client component works fine.
import products from "@/data/products.json";

export default function ProductPage() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const product = products.find((p) => String(p.id) === String(id)) as Product | undefined;

    if (!product) {
        return <div>Product not found</div>;
    }

    return (
        <div className="container mx-auto px-4 md:px-6 py-10">
            <div className="grid md:grid-cols-2 gap-10">
                {/* Gallery */}
                <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

                {/* Details */}
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                        <p className="text-lg text-muted-foreground">{product.category}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className="w-5 h-5 fill-current" />
                            ))}
                        </div>
                        <span className="text-sm text-gray-500">(5.0)</span>
                    </div>

                    <div className="flex items-center gap-4 align-middle">
                        <p className="text-3xl font-bold text-primary">
                            ৳{product.price.toFixed(2)}
                        </p>
                        <span className={`px-2 py-1 text-sm font-semibold rounded ${product.stock && product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {product.stock && product.stock > 0 ? 'In Stock' : 'Stock Out'}
                        </span>
                    </div>

                    <p className="text-gray-600 leading-relaxed">
                        {product.description}
                    </p>

                    <div className="space-y-4 pt-6 border-t">
                        <Button
                            size="lg"
                            className="w-full rounded-full text-lg"
                            onClick={() => addToCart(product)}
                            disabled={!product.stock || product.stock <= 0}
                        >
                            {product.stock && product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </Button>
                        <Button size="lg" variant="outline" className="w-full rounded-full text-lg">
                            Add to Wishlist
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

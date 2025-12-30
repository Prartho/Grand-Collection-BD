"use client";

import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function WishlistPage() {
    const { wishlist, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();

    return (
        <div className="container mx-auto px-4 py-10 min-h-[60vh]">
            <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>

            {wishlist.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-400">Your wishlist is empty</h2>
                    <Link href="/shop">
                        <Button>Continue Shopping</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.map((product) => (
                        <div key={product.id} className="flex gap-4 p-4 border rounded-xl hover:shadow-lg transition-shadow bg-white">
                            <div className="relative w-24 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                                <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex flex-col justify-between flex-1">
                                <div>
                                    <h3 className="font-bold text-lg">{product.name}</h3>
                                    <p className="text-gray-500 text-sm">{product.category}</p>
                                    <p className="font-bold text-primary mt-1">৳{product.price}</p>
                                </div>
                                <div className="flex gap-2 mt-4">
                                    <Button
                                        size="sm"
                                        className="flex-1 bg-black hover:bg-gray-800"
                                        onClick={() => addToCart(product)}
                                        disabled={product.stock <= 0}
                                    >
                                        <ShoppingBag className="w-4 h-4 mr-2" />
                                        {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100"
                                        onClick={() => removeFromWishlist(product.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

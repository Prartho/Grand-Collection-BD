"use client"

import { Product } from "@/types"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/context/CartContext"

interface ProductCardProps {
    product: Product
}

// ... (interfaces remain same)
import { useWishlist } from "@/context/WishlistContext"
import { Heart } from "lucide-react"

// ... 

export function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    const isOutOfStock = product.stock <= 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;
    const isWishlisted = isInWishlist(product.id);

    const toggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        if (isWishlisted) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    return (
        <div className="group relative bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:shadow-pink-100/50 transition-all duration-300 transform hover:-translate-y-1">
            <Link href={`/product/${product.id}`} className="block">
                <div className="relative aspect-[3/4] w-full bg-gray-100 overflow-hidden">
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className={`object-cover transition-transform duration-700 group-hover:scale-110 ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}
                    />

                    {/* Status Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {isOutOfStock && (
                            <span className="bg-red-500 text-white px-3 py-1 text-xs font-bold rounded uppercase tracking-wider shadow-sm">
                                Sold Out
                            </span>
                        )}
                        {!isOutOfStock && isLowStock && (
                            <span className="bg-orange-500 text-white px-3 py-1 text-xs font-bold rounded uppercase tracking-wider shadow-sm">
                                Only {product.stock} Left!
                            </span>
                        )}
                        {!isOutOfStock && !isLowStock && (
                            <span className="bg-green-500/90 backdrop-blur-sm text-white px-3 py-1 text-xs font-bold rounded uppercase tracking-wider shadow-sm">
                                Available
                            </span>
                        )}
                    </div>

                    {/* Wishlist Button */}
                    <button
                        onClick={toggleWishlist}
                        className={`absolute top-3 right-3 z-20 p-2 rounded-full shadow-sm transition-all duration-300 ${isWishlisted ? 'bg-pink-500 text-white' : 'bg-white/90 text-gray-400 hover:text-pink-500'}`}
                    >
                        <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>

                    {!isOutOfStock && (
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-90 group-hover:scale-100 hidden md:block">
                            <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm text-gray-900">
                                <ShoppingCart className="h-4 w-4" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-500 font-medium mb-1">{product.category}</p>
                            <h3 className="font-bold text-gray-900 leading-tight group-hover:text-pink-600 transition-colors">
                                {product.name}
                            </h3>
                        </div>
                        <p className="font-bold text-lg text-gray-900">৳{product.price}</p>
                    </div>
                </div>
            </Link>

            <div className="px-5 pb-5">
                <Button
                    className={`w-full rounded-xl font-medium transition-all ${isOutOfStock
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed hover:bg-gray-100'
                        : 'bg-gray-900 text-white hover:bg-pink-600 hover:shadow-lg'}`}
                    disabled={isOutOfStock}
                    onClick={(e) => {
                        e.preventDefault();
                        if (!isOutOfStock) addToCart(product);
                    }}
                >
                    {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </Button>
            </div>
        </div>
    )
}

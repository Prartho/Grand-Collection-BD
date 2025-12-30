"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function CartPage() {
    const { cart, removeFromCart, total } = useCart();
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    const handleCheckout = () => {
        if (!isAuthenticated) {
            router.push("/login?redirect=/checkout");
        } else {
            router.push("/checkout"); // Assuming checkout page exists or we mock it
            alert("Proceeding to checkout (Mock)...");
        }
    };

    if (cart.length === 0) {
        return (
            <div className="container mx-auto px-4 md:px-6 py-20 flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="h-20 w-20 bg-pink-50 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="h-10 w-10 text-primary" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight mb-4">Your Cart is Empty</h1>
                <p className="text-gray-500 max-w-md mb-8">
                    Looks like you haven&apos;t added anything to your cart yet.
                    Start shopping to find your new favorite outfit!
                </p>
                <Link href="/shop">
                    <Button size="lg" className="rounded-full px-8">
                        Start Shopping
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold mb-8">Your Cart</h1>
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-4">
                    {cart.map((item) => (
                        <div key={item.id} className="flex gap-4 p-4 border rounded-lg bg-white">
                            <div className="relative h-24 w-24 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                                <Image src={item.image} alt={item.name} fill className="object-cover" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold">{item.name}</h3>
                                <p className="text-primary font-bold">৳{item.price}</p>
                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => removeFromCart(item.id)}
                            >
                                <Trash2 className="h-5 w-5" />
                            </Button>
                        </div>
                    ))}
                </div>

                <div className="bg-gray-50 p-6 rounded-lg h-fit">
                    <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                    <div className="flex justify-between mb-2">
                        <span>Subtotal</span>
                        <span>৳{total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-4">
                        <span>Shipping</span>
                        <span>৳60.00</span>
                    </div>
                    <div className="border-t pt-4 flex justify-between font-bold text-lg mb-6">
                        <span>Total</span>
                        <span>৳{(total + 60).toFixed(2)}</span>
                    </div>

                    <Button onClick={handleCheckout} className="w-full" size="lg">
                        {isAuthenticated ? "Proceed to Checkout" : "Login to Checkout"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

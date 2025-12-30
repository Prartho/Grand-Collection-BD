"use client";

import { useState, useEffect } from "react"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { Order } from "@/types"

export default function CheckoutPage() {
    const { cart, total, clearCart } = useCart()
    const { user } = useAuth()
    const router = useRouter()

    const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Confirm
    const [formData, setFormData] = useState({
        address: "",
        city: "",
        phone: "",
        paymentMethod: "cod", // cod, banking, bkash
        transactionId: ""
    })

    useEffect(() => {
        if (cart.length === 0) {
            router.push("/shop");
        }
    }, [cart, router]);

    const handlePlaceOrder = () => {
        const newOrder: Order = {
            id: Math.random().toString(36).substr(2, 9),
            user: user ? { name: user.name, email: user.email, id: user.id } : { name: "Guest", email: "guest@example.com" },
            items: cart,
            total: total + 60, // + Shipping
            status: "Pending", // Pending, Confirmed, Cancelled
            date: new Date().toISOString(),
            shipping: {
                address: formData.address,
                city: formData.city,
                phone: formData.phone
            },
            payment: {
                method: formData.paymentMethod,
                transactionId: formData.transactionId
            }
        };

        // Save to local storage for Admin to see
        const existingOrders = JSON.parse(localStorage.getItem("grand_orders") || "[]");
        localStorage.setItem("grand_orders", JSON.stringify([newOrder, ...existingOrders]));

        clearCart();
        router.push("/account/orders");
    };

    return (
        <div className="container mx-auto px-4 md:px-6 py-10 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    {/* Step 1: Shipping */}
                    <div className={`p-6 border rounded-lg ${step === 1 ? 'bg-white ring-2 ring-primary/20' : 'bg-gray-50 opacity-60'}`}>
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</span>
                            Shipping Details
                        </h2>
                        {step === 1 && (
                            <div className="space-y-4">
                                <Input
                                    placeholder="Full Address"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        placeholder="City"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    />
                                    <Input
                                        placeholder="Phone Number"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <Button
                                    className="w-full"
                                    onClick={() => {
                                        if (formData.address && formData.phone) setStep(2)
                                        else alert("Please fill in address and phone")
                                    }}
                                >
                                    Continue to Payment
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Step 2: Payment */}
                    <div className={`p-6 border rounded-lg ${step === 2 ? 'bg-white ring-2 ring-primary/20' : 'bg-gray-50 opacity-60'}`}>
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">2</span>
                            Payment Method
                        </h2>
                        {step === 2 && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-4">
                                    {['cod', 'banking', 'bkash'].map((m) => (
                                        <div
                                            key={m}
                                            className={`cursor-pointer p-4 border rounded text-center capitalize font-medium ${formData.paymentMethod === m ? 'border-primary bg-pink-50 text-primary' : 'hover:bg-gray-50'}`}
                                            onClick={() => setFormData({ ...formData, paymentMethod: m })}
                                        >
                                            {m === 'cod' ? 'Cash On Delivery' : m}
                                        </div>
                                    ))}
                                </div>

                                {formData.paymentMethod !== 'cod' && (
                                    <div className="p-4 bg-gray-50 rounded border animate-in fade-in">
                                        <p className="text-sm text-gray-600 mb-2">Please transfer ৳{(total + 60).toFixed(2)} to our {formData.paymentMethod} account: <strong>017XXXXXXXX</strong></p>
                                        <Input
                                            placeholder="Enter Transaction ID"
                                            value={formData.transactionId}
                                            onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                                        />
                                    </div>
                                )}

                                <div className="flex gap-4">
                                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                                    <Button className="flex-1" onClick={handlePlaceOrder}>Place Order</Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Order Summary */}
                <div className="h-fit p-6 bg-gray-50 rounded-lg border sticky top-24">
                    <h3 className="font-semibold mb-4">Order Summary</h3>
                    <div className="space-y-4 mb-6 max-h-[300px] overflow-auto">
                        {cart.map((item) => (
                            <div key={item.id} className="flex justify-between text-sm">
                                <span className="text-gray-600">{item.quantity}x {item.name}</span>
                                <span className="font-medium">৳{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="border-t pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>
                            <span>৳{total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span>Shipping</span>
                            <span>৳60.00</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg pt-2 border-t">
                            <span>Total</span>
                            <span>৳{(total + 60).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

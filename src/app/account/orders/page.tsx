"use client"

import { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Package, CheckCircle, XCircle, Clock } from "lucide-react"
import { Order, Product } from "@/types"

export default function OrdersPage() {
    const [orders] = useState<Order[]>(() => {
        if (typeof window !== "undefined") {
            const allOrders = JSON.parse(localStorage.getItem("grand_orders") || "[]");
            const storedUser = JSON.parse(localStorage.getItem("grand_current_user") || "null");
            if (storedUser) {
                return allOrders.filter((o: Order) => o.user.email === storedUser.email);
            }
        }
        return [];
    });

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'confirmed': return 'text-green-600 bg-green-50 border-green-200';
            case 'cancelled': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status.toLowerCase()) {
            case 'confirmed': return <CheckCircle className="h-4 w-4" />;
            case 'cancelled': return <XCircle className="h-4 w-4" />;
            default: return <Clock className="h-4 w-4" />;
        }
    }

    if (orders.length === 0) {
        return (
            <div className="container px-4 py-10 flex flex-col items-center text-center">
                <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Package className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold">You haven&apos;t placed any orders yet</h3>
                <p className="text-gray-500 mb-6">You haven&apos;t placed any orders yet. Go shop!</p>
                <Link href="/shop"><Button>Browse Products</Button></Link>
            </div>
        )
    }

    return (
        <div className="container px-4 py-10 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
                <Package className="h-8 w-8 text-primary" /> My Orders
            </h1>

            <div className="space-y-6">
                {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="bg-gray-50 p-4 flex flex-wrap gap-4 items-center justify-between border-b">
                            <div className="flex gap-6 text-sm">
                                <div>
                                    <p className="text-gray-500">Order Placed</p>
                                    <p className="font-medium">{new Date(order.date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Total</p>
                                    <p className="font-medium">৳{order.total.toFixed(2)}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Order ID</p>
                                    <p className="font-medium">#{order.id}</p>
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border ${getStatusColor(order.status)}`}>
                                {getStatusIcon(order.status)} {order.status}
                            </div>
                        </div>

                        <div className="p-4">
                            <div className="space-y-4">
                                {order.items.map((item: Product & { quantity: number }) => (
                                    <div key={item.id} className="flex gap-4 items-center">
                                        <div className="h-16 w-16 bg-gray-100 rounded flex-shrink-0 overflow-hidden relative">
                                            {item.image && <img src={item.image} className="object-cover w-full h-full" />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold">{item.name}</p>
                                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-medium">৳{(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

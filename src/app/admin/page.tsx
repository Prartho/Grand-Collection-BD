"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Package, Users, ShoppingBag, Trash2, Edit2, CheckCircle, XCircle, MessageCircle, Send } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { Product, Order, ChatMessage, User } from "@/types"
import Image from "next/image"

export default function AdminPage() {
    const { user, isAuthenticated, getAllUsers } = useAuth()
    const router = useRouter()

    const [activeTab, setActiveTab] = useState<"products" | "users" | "orders" | "messages">("products")
    const [isAdding, setIsAdding] = useState(false)
    const [isEditing, setIsEditing] = useState<string | null>(null)

    const [products, setProducts] = useState<Product[]>([])
    const [usersList] = useState<User[]>(() => {
        if (typeof window !== "undefined") {
            return getAllUsers();
        }
        return [];
    })
    const [orders, setOrders] = useState<Order[]>(() => {
        if (typeof window !== "undefined") {
            return JSON.parse(localStorage.getItem("grand_orders") || "[]");
        }
        return [];
    })

    // Chat state
    const [allMessages, setAllMessages] = useState<ChatMessage[]>(() => {
        if (typeof window !== "undefined") {
            return JSON.parse(localStorage.getItem("grand_chat_messages") || "[]");
        }
        return [];
    })
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
    const [chatInput, setChatInput] = useState("")
    const chatScrollRef = useRef<HTMLDivElement>(null)

    const [formData, setFormData] = useState({
        name: "",
        price: "",
        category: "",
        image: "",
        description: "",
        gender: "Women",
        stock: "0"
    })

    const fetchProducts = useCallback(async () => {
        try {
            const res = await fetch("/api/products");
            const data = await res.json();
            if (Array.isArray(data)) setProducts(data);
        } catch (error) {
            console.error(error, "Failed to fetch products");
        }
    }, [])

    useEffect(() => {
        // Secure the page
        if (!isAuthenticated || user?.role !== 'admin') {
            if (typeof window !== 'undefined') {
                if (!localStorage.getItem("grand_current_user")) {
                    router.push("/login?redirect=/admin");
                } else {
                    router.push("/");
                }
            }
        } else {
            // Chat polling
            const loadMessages = () => {
                const stored = JSON.parse(localStorage.getItem("grand_chat_messages") || "[]");
                setAllMessages(stored);
            }
            const interval = setInterval(loadMessages, 3000); // Poll for new messages
            return () => clearInterval(interval);
        }
    }, [user, isAuthenticated, router]);

    // Separate effect for fetching products to avoid setState in render-path if it were synchronous
    // though async fetch is fine, but ESLint is strict.
    useEffect(() => {
        if (isAuthenticated && user?.role === 'admin') {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchProducts();
        }
    }, [isAuthenticated, user, fetchProducts]);

    // Derived state for chat sessions (Unique users who have messaged)
    const chatSessions = Array.from(new Set(allMessages.map(m => m.sessionId))).map(sessionId => {
        const lastMsg = allMessages.filter(m => m.sessionId === sessionId).pop();
        return {
            sessionId,
            lastMessage: lastMsg?.text || "",
            senderName: lastMsg?.senderName || "Unknown",
            timestamp: lastMsg?.timestamp || ""
        }
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Messages for the active session
    const activeChatMessages = useMemo(() => activeSessionId
        ? allMessages.filter(m => m.sessionId === activeSessionId)
        : [], [allMessages, activeSessionId]);

    // Auto-scroll chat
    useEffect(() => {
        if (activeTab === 'messages' && chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [activeChatMessages, activeTab]);


    if (!user || user.role !== 'admin') {
        return <div className="p-10 text-center">Checking access permissions...</div>
    }

    // Image Upload Handler
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        // Validate
        if (!formData.name || !formData.price || !formData.stock) {
            alert("Please fill in required fields (Name, Price, Stock)");
            return;
        }

        const payload = {
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock) || 0
        };

        // If editing
        if (isEditing) {
            try {
                const res = await fetch("/api/products", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: isEditing, ...payload })
                });

                if (res.ok) {
                    alert("Product updated successfully!");
                    setIsEditing(null);
                    setFormData({ name: "", price: "", category: "", image: "", description: "", gender: "Women", stock: "0" });
                    fetchProducts(); // Refresh list from server
                } else {
                    alert("Failed to update product");
                }
            } catch (error) {
                console.error(error);
                alert("Error updating product");
            }
            return;
        }

        // If adding new
        try {
            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            if (res.ok) {
                alert("Product added successfully!")
                setFormData({ name: "", price: "", category: "", image: "", description: "", gender: "Women", stock: "0" });
                setIsAdding(false);
                fetchProducts(); // Refresh
            } else {
                alert("Failed to add product")
            }
        } catch (err) {
            console.error(err)
            alert("Error adding product")
        }
    }

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this product?")) {
            try {
                const res = await fetch(`/api/products?id=${id}`, {
                    method: "DELETE"
                });
                if (res.ok) {
                    alert("Product deleted");
                    fetchProducts();
                } else {
                    alert("Failed to delete");
                }
            } catch (e) {
                alert("Error deleting product");
            }
        }
    }

    const handleEdit = (product: Product) => {
        setIsEditing(product.id)
        setIsAdding(true)
        setFormData({
            name: product.name,
            price: product.price.toString(),
            category: product.category,
            image: product.image,
            description: product.description,
            gender: product.gender || "Women",
            stock: product.stock !== undefined ? product.stock.toString() : "0"
        })
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const updateOrderStatus = async (orderId: string, status: string) => {
        // 1. Update Local Order Status first
        const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: status as "Pending" | "Confirmed" | "Cancelled" } : o);
        setOrders(updatedOrders);
        localStorage.setItem("grand_orders", JSON.stringify(updatedOrders));

        // 2. If status is Confirmed, deduct stock from API
        if (status === 'Confirmed') {
            const order = orders.find(o => o.id === orderId);
            if (!order) return;

            // Process each item in the order
            for (const item of order.items) {
                try {
                    const productToUpdate = products.find(p => p.id === item.id);
                    if (productToUpdate) {
                        const newStock = Math.max(0, productToUpdate.stock - item.quantity);

                        // Call PUT API
                        await fetch("/api/products", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                ...productToUpdate,
                                stock: newStock
                            })
                        });
                    }
                } catch (error) {
                    console.error(`Failed to update stock for item ${item.name}`, error);
                    alert(`Warning: Failed to deduct stock for ${item.name}`);
                }
            }
            // Refresh products list after updates
            fetchProducts();
        }
    }

    // Chat Reply
    const handleSendReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || !activeSessionId) return;

        const newMessage: ChatMessage = {
            id: Date.now(),
            text: chatInput,
            sender: "admin",
            senderName: "Admin",
            sessionId: activeSessionId,
            timestamp: new Date().toISOString()
        };

        const updated = [...allMessages, newMessage];
        localStorage.setItem("grand_chat_messages", JSON.stringify(updated));
        setAllMessages(updated);
        setChatInput("");
    };

    return (
        <div className="container mx-auto px-4 md:px-6 py-10">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Welcome back, {user?.name}.</p>
                </div>
                <div className="flex flex-wrap gap-2 md:gap-4">
                    <Button
                        variant={activeTab === 'users' ? "default" : "outline"}
                        onClick={() => setActiveTab("users")}
                        size="sm"
                    >
                        <Users className="mr-2 h-4 w-4" /> Users
                    </Button>
                    <Button
                        variant={activeTab === 'orders' ? "default" : "outline"}
                        onClick={() => setActiveTab("orders")}
                        size="sm"
                    >
                        <ShoppingBag className="mr-2 h-4 w-4" /> Orders
                    </Button>
                    <Button
                        variant={activeTab === 'messages' ? "default" : "outline"}
                        onClick={() => setActiveTab("messages")}
                        size="sm"
                    >
                        <MessageCircle className="mr-2 h-4 w-4" /> Messages
                    </Button>
                    <Button
                        variant={activeTab === 'products' ? "default" : "outline"}
                        onClick={() => setActiveTab("products")}
                        size="sm"
                    >
                        <Package className="mr-2 h-4 w-4" /> Products
                    </Button>
                </div>
            </div>

            {activeTab === 'products' ? (
                <>
                    <div className="mb-6">
                        <Button onClick={() => { setIsAdding(!isAdding); setIsEditing(null); setFormData({ name: "", price: "", category: "", image: "", description: "", gender: "Women", stock: "0" }); }}>
                            <Plus className="mr-2 h-4 w-4" /> {isAdding ? "Cancel" : "Add Product"}
                        </Button>
                    </div>

                    {isAdding && (
                        <div className="mb-8 p-6 border rounded-xl bg-gray-50 shadow-inner">
                            <h3 className="font-semibold mb-4">{isEditing ? "Edit Product" : "Add New Product"}</h3>
                            <form onSubmit={handleSubmit} className="grid gap-4 max-w-xl">
                                <Input
                                    placeholder="Product Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="text-sm font-medium mb-1.5 block">Price (৳)</label>
                                        <Input
                                            placeholder="Price"
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-sm font-medium mb-1.5 block">Stock Quantity</label>
                                        <Input
                                            placeholder="Stock"
                                            type="number"
                                            value={formData.stock}
                                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                >
                                    <option value="Women">Women</option>
                                    <option value="Men">Men</option>
                                </select>

                                <Input
                                    placeholder="Category (e.g. Dresses)"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    required
                                />

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Product Image</label>
                                    <div className="flex items-center gap-4">
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="cursor-pointer"
                                        />
                                        {formData.image && (
                                            <div className="h-10 w-10 relative rounded overflow-hidden border">
                                                <Image src={formData.image} alt="Preview" fill className="object-cover" />
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">- OR -</p>
                                    <Input
                                        placeholder="Image URL"
                                        value={formData.image}
                                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    />
                                </div>

                                <Input
                                    placeholder="Description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                                <div className="flex gap-4">
                                    <Button type="submit">{isEditing ? "Update Product" : "Save Product"}</Button>
                                    {isEditing && (
                                        <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                                    )}
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="rounded-md border">
                        <div className="p-4 border-b bg-gray-50">
                            <h3 className="font-semibold">Inventory</h3>
                        </div>
                        <div className="divide-y relative">
                            {products.map((product) => (
                                <div key={product.id} className="flex items-center justify-between p-4 hover:bg-gray-50/50">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 font-bold bg-gray-100 rounded flex items-center justify-center text-xs overflow-hidden relative">
                                            {product.image ? <Image src={product.image} alt={product.name} fill className="object-cover" /> : "IMG"}
                                        </div>
                                        <div>
                                            <p className="font-medium">{product.name}</p>
                                            <div className="flex gap-2 text-xs text-muted-foreground">
                                                <span>{product.category}</span>
                                                <span>•</span>
                                                <span className={product.stock > 0 ? "text-green-600" : "text-red-500 font-bold"}>
                                                    {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="font-mono text-sm">৳{product.price}</p>
                                        <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(product.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            ) : activeTab === 'orders' ? (
                <div className="rounded-md border">
                    <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-semibold">Customer Orders</h3>
                    </div>
                    <div className="divide-y">
                        {orders.map((order) => (
                            <div key={order.id} className="p-4">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="font-bold text-lg">Order #{order.id}</p>
                                        <p className="text-sm text-gray-500">by {order.user.name} ({order.user.email})</p>
                                        <p className="text-xs text-gray-400">{new Date(order.date).toLocaleString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-xl">৳{order.total.toFixed(2)}</p>
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${order.status === 'Confirmed' ? 'bg-green-100 text-green-700' : order.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {order.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-3 rounded mb-4 text-sm">
                                    <p><strong>Shipping:</strong> {order.shipping.address}, {order.shipping.city} ({order.shipping.phone})</p>
                                    <p className="capitalize"><strong>Payment:</strong> {order.payment.method} {order.payment.transactionId && `(Trx: ${order.payment.transactionId})`}</p>
                                </div>

                                <div className="space-y-2 mb-4">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="flex justify-between text-sm border-b pb-1 last:border-0">
                                            <span>{item.quantity}x {item.name}</span>
                                            <span>৳{(item.price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>

                                {order.status === 'Pending' && (
                                    <div className="flex gap-4">
                                        <Button
                                            className="bg-green-600 hover:bg-green-700"
                                            onClick={() => updateOrderStatus(order.id, 'Confirmed')}
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" /> Accept Order
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Reject Order
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {orders.length === 0 && (
                            <div className="p-8 text-center text-gray-500">No orders found.</div>
                        )}
                    </div>
                </div>
            ) : activeTab === 'messages' ? (
                <div className="border rounded-xl flex h-[600px] bg-white overflow-hidden">
                    {/* Sidebar: Session List */}
                    <div className="w-1/3 border-r bg-gray-50 overflow-y-auto">
                        <div className="p-4 border-b">
                            <h3 className="font-semibold flex items-center gap-2">
                                <MessageCircle className="h-4 w-4" /> Conversations
                            </h3>
                        </div>
                        {chatSessions.length === 0 && (
                            <p className="p-8 text-center text-sm text-muted-foreground">No active conversations</p>
                        )}
                        {chatSessions.map((session, i) => (
                            <div
                                key={session.sessionId || i}
                                onClick={() => setActiveSessionId(session.sessionId)}
                                className={`p-4 border-b cursor-pointer hover:bg-white transition-colors ${activeSessionId === session.sessionId ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <p className="font-semibold text-sm">{session.senderName}</p>
                                    <span className="text-xs text-gray-500">{new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <p className="text-xs text-gray-500 truncate">{session.lastMessage}</p>
                            </div>
                        ))}
                    </div>

                    {/* Active Chat Area */}
                    <div className="flex-1 flex flex-col">
                        {activeSessionId ? (
                            <>
                                <div className="p-4 border-b bg-white flex justify-between items-center shadow-sm z-10">
                                    <div>
                                        <h3 className="font-semibold">
                                            {chatSessions.find(s => s.sessionId === activeSessionId)?.senderName || 'Chat'}
                                        </h3>
                                        <p className="text-xs text-gray-500">Active Now</p>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50" ref={chatScrollRef}>
                                    {activeChatMessages.map((msg) => (
                                        <div key={msg.id} className={`flex gap-3 ${msg.sender === 'admin' ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-xs ${msg.sender === 'admin' ? 'bg-purple-600 text-white' : 'bg-pink-600 text-white'}`}>
                                                {msg.sender === 'admin' ? 'A' : msg.senderName.charAt(0)}
                                            </div>
                                            <div className={`max-w-[70%] p-3 rounded-lg text-sm shadow-sm ${msg.sender === 'admin' ? 'bg-purple-600 text-white' : 'bg-white border'}`}>
                                                <div className="flex justify-between items-center gap-4 mb-1 opacity-80 text-xs">
                                                    <span className="font-bold">{msg.sender === 'admin' ? 'Support' : msg.senderName}</span>
                                                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                <p>{msg.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-4 border-t bg-white">
                                    <form onSubmit={handleSendReply} className="flex gap-2">
                                        <Input
                                            placeholder="Type a reply..."
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                        />
                                        <Button type="submit" disabled={!chatInput.trim()}>
                                            <Send className="h-4 w-4" /> Send
                                        </Button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                                <MessageCircle className="h-12 w-12 mb-4 opacity-20" />
                                <p>Select a conversation to start chatting</p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="rounded-md border">
                    <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-semibold">Registered Users</h3>
                    </div>
                    <div className="divide-y">
                        {usersList.map((u) => (
                            <div key={u.id} className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-pink-100 rounded-full flex items-center justify-center text-pink-700 font-bold">
                                        {u.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{u.name}</p>
                                        <p className="text-sm text-muted-foreground">{u.email}</p>
                                    </div>
                                </div>
                                <div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {usersList.length === 0 && (
                            <div className="p-8 text-center text-gray-500">No users found.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

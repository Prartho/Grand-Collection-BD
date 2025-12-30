export interface Product {
    id: string;
    name: string;
    price: number;
    category: string;
    image: string;
    description: string;
    gender: "Women" | "Men";
    stock: number;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
}

export interface Order {
    id: string;
    user: {
        name: string;
        email: string;
        id?: string;
    };
    items: (Product & { quantity: number })[];
    total: number;
    status: "Pending" | "Confirmed" | "Cancelled";
    date: string;
    shipping: {
        address: string;
        city: string;
        phone: string;
    };
    payment: {
        method: string;
        transactionId?: string;
    };
}

export interface ChatMessage {
    id: number;
    text: string;
    sender: "admin" | "user";
    senderName: string;
    sessionId: string;
    timestamp: string;
}

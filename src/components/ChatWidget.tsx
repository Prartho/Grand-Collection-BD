"use client"

import { useState, useEffect, useRef } from "react"
import { MessageCircle, Send, X, User as UserIcon, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/context/AuthContext"
import { ChatMessage } from "@/types"

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputValue, setInputValue] = useState("")
    const { user } = useAuth()
    const scrollRef = useRef<HTMLDivElement>(null)

    // Generate or retrieve session ID for this browser/user
    // Generate or retrieve session ID for this browser/user
    const [sessionId] = useState<string | null>(() => {
        if (typeof window !== "undefined") {
            const storedUser = JSON.parse(localStorage.getItem("grand_current_user") || "null");
            if (storedUser?.email) return storedUser.email;

            const stored = localStorage.getItem("grand_chat_session_id");
            if (stored) return stored;

            const newSid = "guest_" + Math.random().toString(36).substr(2, 9);
            localStorage.setItem("grand_chat_session_id", newSid);
            return newSid;
        }
        return null;
    });

    // Load messages on mount and poll for changes
    useEffect(() => {
        if (!sessionId) return;

        const loadMessages = () => {
            const allMessages: ChatMessage[] = JSON.parse(localStorage.getItem("grand_chat_messages") || "[]");
            // Filter only messages belonging to this session
            const myMessages = allMessages.filter((m) => m.sessionId === sessionId);
            setMessages(myMessages);
        }

        loadMessages();
        const interval = setInterval(loadMessages, 2000);
        return () => clearInterval(interval);
    }, [sessionId]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const newMessage: ChatMessage = {
            id: Date.now(),
            text: inputValue,
            sender: user?.role === "admin" ? "admin" : "user",
            senderName: user ? user.name : "Guest",
            sessionId: sessionId || "unknown", // Tag message with session ID
            timestamp: new Date().toISOString()
        };

        const allMessages = JSON.parse(localStorage.getItem("grand_chat_messages") || "[]");
        const updated = [...allMessages, newMessage];
        localStorage.setItem("grand_chat_messages", JSON.stringify(updated));

        setMessages(prev => [...prev, newMessage]);
        setInputValue("");
    };

    // If I'm admin, I don't use this widget to chat with myself. 
    // Admin uses the dashboard. This widget is for CUSTOMERS.
    if (user?.role === 'admin') return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {isOpen ? (
                <div className="w-80 h-96 bg-white border rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in">
                    <div className="bg-primary p-4 flex justify-between items-center text-primary-foreground">
                        <div className="flex items-center gap-2 font-semibold">
                            <MessageCircle className="h-5 w-5" /> Live Support
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-primary/50" onClick={() => setIsOpen(false)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex-1 bg-gray-50 p-4 overflow-y-auto space-y-4" ref={scrollRef}>
                        {messages.length === 0 && (
                            <p className="text-center text-sm text-gray-500 mt-10">
                                👋 Hi! How can we help you today?
                            </p>
                        )}
                        {messages.map((msg) => {
                            const isAdmin = msg.sender === 'admin';

                            return (
                                <div key={msg.id} className={`flex gap-2 ${isAdmin ? 'flex-row' : 'flex-row-reverse'}`}>
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}`}>
                                        {isAdmin ? <Shield className="h-4 w-4" /> : <UserIcon className="h-4 w-4" />}
                                    </div>
                                    <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${isAdmin ? 'bg-white border rounded-tl-none shadow-sm' : 'bg-primary text-primary-foreground rounded-tr-none'}`}>
                                        <p className="font-bold text-[10px] opacity-70 mb-1">{isAdmin ? 'Support' : 'You'}</p>
                                        <p>{msg.text}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    <form onSubmit={handleSend} className="p-3 bg-white border-t flex gap-2">
                        <Input
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1"
                        />
                        <Button size="icon" type="submit">
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            ) : (
                <Button
                    onClick={() => setIsOpen(true)}
                    size="lg"
                    className="rounded-full h-14 w-14 shadow-xl hover:scale-105 transition-transform bg-primary text-white"
                >
                    <MessageCircle className="h-6 w-6" />
                </Button>
            )}
        </div>
    )
}

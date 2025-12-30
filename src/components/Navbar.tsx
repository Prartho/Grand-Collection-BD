"use client";

import Link from "next/link"
import { ShoppingCart, Heart, User, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"

export default function Navbar() {
    const { cart } = useCart();
    const { isAuthenticated } = useAuth();

    return (
        <nav className="sticky top-0 z-50 w-full bg-white/50 backdrop-blur-md border-b border-white/20 shadow-sm transition-all duration-300">
            <header className="w-full">
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">

                    {/* LEFT: Logo & Links */}
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-rose-600 flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg ring-2 ring-white/50 group-hover:scale-105 transition-transform duration-500">
                                G
                            </div>
                            <span className="hidden font-serif font-bold sm:inline-block text-2xl tracking-tight text-gray-900 group-hover:text-primary transition-colors duration-300">
                                Grand Collection
                            </span>
                        </Link>

                        <nav className="hidden md:flex items-center gap-8 text-xs font-bold tracking-[0.15em] uppercase text-gray-600">
                            <Link href="/" className="hover:text-primary transition-colors duration-300 relative group">
                                Home
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                            <Link href="/shop" className="hover:text-primary transition-colors duration-300 relative group">
                                Shop
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                            <Link href="/shop?gender=Men" className="hover:text-primary transition-colors duration-300 relative group">
                                Men
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                            <Link href="/shop?gender=Women" className="hover:text-primary transition-colors duration-300 relative group">
                                Women
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                        </nav>
                    </div>

                    {/* RIGHT: Search & Actions */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2">
                            {/* Search Bar */}
                            <div className="relative group">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const form = e.target as HTMLFormElement;
                                        const input = form.elements.namedItem('q') as HTMLInputElement;
                                        if (input.value.trim()) {
                                            window.location.href = `/shop?q=${encodeURIComponent(input.value)}`;
                                        }
                                    }}
                                    className="flex items-center"
                                >
                                    <Input
                                        name="q"
                                        type="text"
                                        placeholder="Search..."
                                        className="w-0 opacity-0 group-hover:w-40 group-hover:opacity-100 transition-all duration-300 mr-2 border-primary/20 focus:w-40 focus:opacity-100 h-9"
                                    />
                                    <Button variant="ghost" size="icon" type="submit">
                                        <Search className="h-5 w-5" />
                                        <span className="sr-only">Search</span>
                                    </Button>
                                </form>
                            </div>

                            <Button variant="ghost" size="icon" asChild>
                                <Link href="/wishlist">
                                    <Heart className="h-5 w-5" />
                                    <span className="sr-only">Wishlist</span>
                                </Link>
                            </Button>

                            <Button variant="ghost" size="icon" asChild>
                                <Link href="/cart" className="relative">
                                    <ShoppingCart className="h-5 w-5" />
                                    {cart.length > 0 && (
                                        <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-white text-[10px] rounded-full flex items-center justify-center">
                                            {cart.length}
                                        </span>
                                    )}
                                    <span className="sr-only">Cart</span>
                                </Link>
                            </Button>

                            <Button variant="ghost" size="icon" asChild>
                                <Link href={isAuthenticated ? "/account" : "/login"}>
                                    <User className="h-5 w-5" />
                                    <span className="sr-only">Account</span>
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>
        </nav>
    )
}

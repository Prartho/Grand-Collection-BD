"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Package, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccountPage() {
    const { user, logout, updateProfile } = useAuth();
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(() => {
        if (typeof window !== "undefined") {
            const storedUser = JSON.parse(localStorage.getItem("grand_current_user") || "null");
            return {
                name: storedUser?.name || "",
                email: storedUser?.email || ""
            };
        }
        return { name: "", email: "" };
    });

    useEffect(() => {
        if (!user && typeof window !== "undefined") {
            router.push("/login");
        }
    }, [user, router]);

    if (!user) return null;

    const handleSave = () => {
        updateProfile(formData.name, formData.email);
        setIsEditing(false);
    };

    return (
        <div className="container mx-auto px-4 md:px-6 py-10">
            <h1 className="text-3xl font-bold tracking-tight mb-8">My Account</h1>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Sidebar / Menu */}
                <div className="bg-gray-50 p-6 rounded-lg h-fit">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                            <User className="h-6 w-6 text-primary" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-semibold truncate">{user.name}</p>
                            <p className="text-sm text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        <Button variant="ghost" className="w-full justify-start text-primary font-medium bg-pink-50">
                            <User className="mr-2 h-4 w-4" /> Profile
                        </Button>
                        {user.role === 'admin' && (
                            <Link href="/admin">
                                <Button variant="ghost" className="w-full justify-start text-purple-600 hover:text-purple-700 hover:bg-purple-50">
                                    <Shield className="mr-2 h-4 w-4" /> Admin Panel
                                </Button>
                            </Link>
                        )}
                        <Button variant="ghost" className="w-full justify-start" asChild>
                            <Link href="/account/orders">
                                <Package className="mr-2 h-4 w-4" /> Orders
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={logout}
                        >
                            <LogOut className="mr-2 h-4 w-4" /> Sign Out
                        </Button>
                    </nav>
                </div>

                {/* Content */}
                <div className="md:col-span-2">
                    <div className="bg-white border rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Profile Information</h2>

                        {isEditing ? (
                            <div className="space-y-4 max-w-md">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Name</label>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Email</label>
                                    <Input
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-4 mt-4">
                                    <Button onClick={handleSave}>Save Changes</Button>
                                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                                        <p className="mt-1 p-2 bg-gray-50 rounded border">{user.name}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Role</label>
                                        <p className="mt-1 p-2 bg-gray-50 rounded border capitalize">{user.role}</p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Email Address</label>
                                    <p className="mt-1 p-2 bg-gray-50 rounded border">{user.email}</p>
                                </div>

                                <div className="mt-6">
                                    <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

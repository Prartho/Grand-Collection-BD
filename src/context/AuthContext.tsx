"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

import { User } from "@/types";

interface LocalUser extends User {
    password?: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<boolean>;
    signup: (name: string, email: string, password: string) => Promise<boolean>;
    logout: () => void;
    updateProfile: (name: string, email: string) => void;
    isAuthenticated: boolean;
    getAllUsers: () => User[]; // For admin
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock initial admin user
const ADMIN_USER: LocalUser = {
    id: "admin-1",
    name: "Prartho",
    email: "skprartho11@gmail.com",
    role: "admin",
    password: "1234"
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(() => {
        if (typeof window !== "undefined") {
            const storedCurrent = localStorage.getItem("grand_current_user");
            return storedCurrent ? JSON.parse(storedCurrent) : null;
        }
        return null;
    });
    const router = useRouter();

    // Initialize DB if empty
    useEffect(() => {
        if (typeof window !== "undefined") {
            const storedUsers = localStorage.getItem("grand_users_db");
            if (!storedUsers) {
                localStorage.setItem("grand_users_db", JSON.stringify([ADMIN_USER]));
            }
        }
    }, []);

    const login = async (email: string, password: string) => {
        const db = JSON.parse(localStorage.getItem("grand_users_db") || "[]");
        const foundUser = db.find((u: LocalUser) => u.email === email && u.password === password);

        if (foundUser) {
            setUser(foundUser);
            localStorage.setItem("grand_current_user", JSON.stringify(foundUser));
            return true;
        }
        return false;
    };

    const signup = async (name: string, email: string, password: string) => {
        const db = JSON.parse(localStorage.getItem("grand_users_db") || "[]");
        if (db.find((u: User) => u.email === email)) {
            return false; // User exists
        }

        const newUser: LocalUser = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            email,
            password,
            role: "user" // Default role
        };

        const newDb = [...db, newUser];
        localStorage.setItem("grand_users_db", JSON.stringify(newDb));

        // Auto login
        setUser(newUser);
        localStorage.setItem("grand_current_user", JSON.stringify(newUser));
        return true;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("grand_current_user");
        router.push("/");
    };

    const updateProfile = (name: string, email: string) => {
        if (!user) return;
        const updatedUser = { ...user, name, email };
        setUser(updatedUser);
        localStorage.setItem("grand_current_user", JSON.stringify(updatedUser));

        // Update in DB as well
        const db = JSON.parse(localStorage.getItem("grand_users_db") || "[]");
        const newDb = db.map((u: LocalUser) => u.id === user.id ? updatedUser : u);
        localStorage.setItem("grand_users_db", JSON.stringify(newDb));
    };

    const getAllUsers = () => {
        return JSON.parse(localStorage.getItem("grand_users_db") || "[]");
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, isAuthenticated: !!user, getAllUsers }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

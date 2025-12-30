"use client";

import { useState, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginContent() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState("");

    const { login, signup } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirect = searchParams.get("redirect") || "/account";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        let success;
        if (isLogin) {
            success = await login(email, password);
            if (!success) setError("Invalid email or password");
        } else {
            success = await signup(name, email, password);
            if (!success) setError("User already exists");
        }

        if (success) {
            // Check if specific admin redirect is needed or mostly stick to default
            if (email === "skprartho11@gmail.com") {
                router.push("/admin");
            } else {
                router.push(redirect);
            }
        }
    };

    return (
        <div className="container flex items-center justify-center min-h-[80vh] py-10">
            <div className="w-full max-w-md p-8 bg-white border rounded-lg shadow-lg">
                <h1 className="text-3xl font-bold text-center mb-6 text-primary">
                    {isLogin ? "Welcome Back" : "Create Account"}
                </h1>

                {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <Input
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}
                    <Input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <Button type="submit" size="lg" className="w-full font-bold">
                        {isLogin ? "Log In" : "Sign Up"}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <p>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            onClick={() => { setIsLogin(!isLogin); setError(""); }}
                            className="text-primary font-bold hover:underline"
                        >
                            {isLogin ? "Sign Up" : "Log In"}
                        </button>
                    </p>
                </div>

                <div className="mt-4 text-center">
                    <Link href="/" className="text-xs text-gray-500 hover:text-gray-900">
                        ← Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="container flex items-center justify-center min-h-[80vh] py-10">
                <div className="animate-pulse">Loading...</div>
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}

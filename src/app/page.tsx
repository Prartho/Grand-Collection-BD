import { getProducts } from "@/lib/productUtils";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { ArrowRight } from "lucide-react";
import { Product } from "@/types";

export default async function Home() {
  const products: Product[] = getProducts();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      {/* Hero Section */}
      <section className="relative w-full h-[80vh] min-h-[600px] overflow-hidden flex items-center justify-center bg-[#fdfafb]">
        {/* Background Blobs */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-pink-200/40 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[100px]" />

        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center">
          <div className="animate-fade-in-up">
            <span className="inline-block py-1 px-3 rounded-full bg-pink-100 text-pink-600 text-sm font-medium tracking-wide mb-6 border border-pink-200">
              NEW SEASON ARRIVALS
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
              Redefine Your <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">Grand Elegance</span>
            </h1>
            <p className="text-lg md:text-2xl text-gray-600 max-w-[700px] mx-auto mb-10 leading-relaxed font-light">
              Discover a world where classic style meets modern comfort.
              Curated collections for the distinguished individual.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/shop">
                <Button size="lg" className="rounded-full text-lg px-8 h-12 shadow-lg hover:shadow-pink-500/25 transition-all hover:scale-105 bg-pink-600 hover:bg-pink-700 border-none">
                  Shop Collection
                </Button>
              </Link>
              <Link href="/shop">
                <Button size="lg" variant="outline" className="rounded-full text-lg px-8 h-12 border-2 hover:bg-white hover:text-pink-600 transition-all hover:scale-105">
                  View Lookbook
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-bold tracking-tight">New Arrivals</h2>
            <Link href="/shop" className="text-primary font-medium flex items-center hover:underline">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...products].reverse().slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Banner Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 overflow-hidden rounded-3xl bg-primary relative h-[300px] flex items-center justify-center text-center">
          {/* Background Image Overlay */}
          <div className="absolute inset-0 opacity-20">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1200"
              alt="Banner"
              fill
              className="object-cover"
            />
          </div>

          <div className="relative z-10 space-y-4 px-4">
            <h2 className="text-3xl md:text-5xl font-bold text-white">
              Exclusive Seasons Sale
            </h2>
            <p className="text-white/90 text-lg">
              Up to 50% off on selected items. Limited time only.
            </p>
            <Button variant="secondary" size="lg" className="mt-4 rounded-full">
              Get Access
            </Button>
          </div>
        </div>
      </section>

      {/* Footer placeholder */}
      <footer className="bg-gray-900 text-white py-12 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">© 2025 Grand Collection. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

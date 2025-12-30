import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Product } from "@/types";

// Helper to get path to data file
const dataFilePath = path.join(process.cwd(), 'src', 'data', 'products.json');

// Helper to read data
function getProductsFromFile() {
    try {
        const fileData = fs.readFileSync(dataFilePath, 'utf8');
        return JSON.parse(fileData);
    } catch (error) {
        return [];
    }
}

// Helper to write data
function saveProductsToFile(products: Product[]) {
    fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2));
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, price, category, image, description, gender, stock } = body;

        // Basic validation
        if (!name || !price) {
            return NextResponse.json({ error: 'Name and price are required' }, { status: 400 });
        }

        const products = getProductsFromFile();

        // Create new product
        const newProduct = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            price,
            category,
            image,
            description,
            gender: gender || "Women",
            stock: stock || 0
        };

        products.push(newProduct);
        saveProductsToFile(products);

        return NextResponse.json({ message: 'Product added successfully', product: newProduct }, { status: 201 });
    } catch (error) {
        console.error('Error adding product:', error);
        return NextResponse.json({ error: 'Failed to add product' }, { status: 500 });
    }
}

// Handle PUT (Update) and DELETE
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { id, name, price, category, image, description, gender, stock } = body;

        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const products = getProductsFromFile();
        const index = products.findIndex((p: Product) => String(p.id) === String(id));

        console.log(`Updating product ${id}: found at index ${index}`);

        if (index === -1) return NextResponse.json({ error: "Product not found" }, { status: 404 });

        products[index] = {
            ...products[index],
            name,
            price,
            category,
            image,
            description,
            gender,
            stock
        };

        saveProductsToFile(products);
        return NextResponse.json({ message: "Updated", product: products[index] });
    } catch (e) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const products = getProductsFromFile();
        const filtered = products.filter((p: Product) => p.id !== id);

        saveProductsToFile(filtered);
        return NextResponse.json({ message: "Deleted" });
    } catch (e) {
        return NextResponse.json({ error: "Delete failed" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const products = getProductsFromFile();
        return NextResponse.json(products);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Failed to read products" }, { status: 500 });
    }
}

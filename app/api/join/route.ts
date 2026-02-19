
import { NextResponse } from "next/server";
import { gameStore } from "@/lib/store";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, fullName, email, linkedin, avatar } = body;

        // Basic validation
        if (!name || !fullName || !email || !avatar) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        const newPlayer = gameStore.addPlayer({ name, fullName, email, linkedin, avatar });

        return NextResponse.json({ success: true, user: newPlayer });
    } catch (error) {
        console.error("Join error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

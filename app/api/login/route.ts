
import { NextResponse } from "next/server";
import { gameStore } from "@/lib/store";

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ error: "Email required" }, { status: 400 });
        }

        const player = gameStore.getPlayerByEmail(email);

        if (player) {
            return NextResponse.json({ success: true, user: player });
        } else {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
    } catch (e) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

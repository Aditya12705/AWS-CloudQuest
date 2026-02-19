
import { NextResponse } from "next/server";
import { gameStore } from "@/lib/store";

export async function GET() {
    const players = gameStore.getAllPlayers();
    return NextResponse.json({ players });
}

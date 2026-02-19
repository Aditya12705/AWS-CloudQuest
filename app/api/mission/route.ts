
import { NextResponse } from "next/server";
import { gameStore } from "@/lib/store";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
        return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const player = gameStore.getPlayer(userId);
    if (!player) {
        return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    // Logic: Find the first mission the user has NOT completed
    const allMissions = gameStore.getAllMissions();
    const completedSet = new Set(player.completedMissions);

    // Find the first mission that is NOT in the completed set
    const nextMission = allMissions.find(m => !completedSet.has(m.id));

    // If no next mission, user has completed all!
    const missionToSend = nextMission || null;

    return NextResponse.json({
        mission: missionToSend,
        user: player
    });
}


export type Player = {
    id: string;
    name: string; // Display Name (Username)
    fullName: string;
    email: string;
    linkedin: string;
    avatar: string;
    score: number;
    completedMissions: number[]; // stored as mission IDs
};

export type Mission = {
    id: number;
    title: string;
    description: string;
    verificationPrompt: string;
    requiredGesture?: string; // e.g. "thumbs up"
    points: number;
};

export type GameState = {
    players: Record<string, Player>;
    currentMissionId: number;
    missions: Mission[];
    isActive: boolean;
};

const INITIAL_MISSIONS: Mission[] = [
    {
        id: 1,
        title: "AWS Logo Hunt",
        description: "Find the AWS logo (on a screen, sticker, or swag) and take a photo of it!",
        verificationPrompt: "A photo containing the AWS logo.",
        requiredGesture: "AWS Logo",
        points: 100
    },
    {
        id: 2,
        title: "Networking Master",
        description: "Take a photo with a speaker or organizer.",
        verificationPrompt: "A photo of at least two people, looking like a conference setting.",
        requiredGesture: "High Five ✋",
        points: 200
    },
    {
        id: 3,
        title: "Laptop Warrior",
        description: "Take a photo of your laptop with code on the screen.",
        verificationPrompt: "A laptop screen showing code editor.",
        requiredGesture: "Thumbs Up 👍",
        points: 150
    }
];

// Singleton to manage state
import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

class GameStore {
    private state: GameState;

    constructor() {
        // Try to load from disk
        const loadedState = this.loadFromDisk();
        if (loadedState) {
            this.state = loadedState;
        } else {
            this.state = {
                players: {},
                currentMissionId: 1,
                missions: INITIAL_MISSIONS,
                isActive: false
            };
        }
    }

    private loadFromDisk(): GameState | null {
        try {
            if (fs.existsSync(DB_PATH)) {
                const data = fs.readFileSync(DB_PATH, "utf-8");
                return JSON.parse(data);
            }
        } catch (e) {
            console.error("Failed to load DB:", e);
        }
        return null;
    }

    private saveToDisk() {
        try {
            const dir = path.dirname(DB_PATH);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(DB_PATH, JSON.stringify(this.state, null, 2));
        } catch (e) {
            console.error("Failed to save DB:", e);
        }
    }

    public getPlayer(id: string) {
        return this.state.players[id];
    }

    public getPlayerByEmail(email: string) {
        return Object.values(this.state.players).find(p => p.email.toLowerCase() === email.toLowerCase());
    }

    public addPlayer(data: { name: string, fullName: string, email: string, linkedin: string, avatar: string }): Player {
        // Check if exists first
        const existing = this.getPlayerByEmail(data.email);
        if (existing) return existing;

        const id = Math.random().toString(36).substring(7);
        const newPlayer: Player = {
            id,
            ...data,
            score: 0,
            completedMissions: []
        };
        this.state.players[id] = newPlayer;
        this.saveToDisk(); // SAVE
        return newPlayer;
    }

    public getAllPlayers() {
        // Return formatted for leaderboard, sorted by score
        return Object.values(this.state.players).sort((a, b) => b.score - a.score);
    }

    public getCurrentMission() {
        return this.state.missions.find(m => m.id === this.state.currentMissionId);
    }

    public getMission(id: number) {
        return this.state.missions.find(m => m.id === id);
    }

    public getAllMissions() {
        return this.state.missions;
    }

    public completeMission(playerId: string, missionId: number) {
        const player = this.state.players[playerId];
        const mission = this.state.missions.find(m => m.id === missionId);

        if (player && mission && !player.completedMissions.includes(missionId)) {
            player.completedMissions.push(missionId);
            player.score += mission.points;
            this.saveToDisk(); // SAVE
            return true;
        }
        return false;
    }
}

// Export a singleton instance
export const gameStore = new GameStore();

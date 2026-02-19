"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

type Player = {
    id: string;
    name: string;
    avatar: string;
    score: number;
};



export default function AdminPage() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState("");

    // Polling for updates
    useEffect(() => {
        if (!isAuthenticated) return;

        const fetchLeaderboard = async () => {
            try {
                const res = await fetch("/api/leaderboard"); // Need to create this API endpoint
                if (res.ok) {
                    const data = await res.json();
                    setPlayers(data.players);
                }
            } catch (error) {
                console.error("Failed to fetch leaderboard", error);
            }
        };

        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 3000); // 3 seconds poll
        return () => clearInterval(interval);
    }, [isAuthenticated]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Simple hardcoded password for hackathon demo
        if (password === "admin123") {
            setIsAuthenticated(true);
        } else {
            alert("Invalid Password");
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 font-sans">
                <Card className="w-full max-w-md bg-black/40 backdrop-blur-xl border-white/10 text-white shadow-2xl">
                    <CardHeader className="text-center">
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
                            Admin Access
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <input
                                    type="password"
                                    placeholder="Enter Admin Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF9900]"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-[#FF9900] hover:bg-[#E88900] text-[#232F3E] font-bold py-3 rounded-lg transition-colors"
                            >
                                Unlock Dashboard
                            </button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen text-white p-4 md:p-8 font-sans">
            <header className="flex flex-col items-center justify-center mb-6 text-center space-y-2">
                <div className="text-xl md:text-2xl font-mono text-[#FF9900] tracking-[0.2em] font-bold uppercase animate-pulse">
                    Live Leaderboard
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent drop-shadow-lg whitespace-nowrap flex items-center justify-center gap-2 md:gap-4">
                    AWS Campus Quest <span className="text-4xl md:text-7xl">🏆</span>
                </h1>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)]">

                {/* Race Track / Visualization */}
                <div className="lg:col-span-2 relative bg-black/30 backdrop-blur-xl rounded-3xl border border-white/10 p-6 overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

                    <h2 className="text-3xl font-bold mb-6 relative z-10">The Race 🏎️</h2>

                    <div className="space-y-6 relative z-10">
                        <AnimatePresence>
                            {players.slice(0, 10).map((player, index) => (
                                <motion.div
                                    key={player.id}
                                    layoutId={player.id}
                                    initial={{ opacity: 0, x: -50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    className="flex items-center gap-4"
                                >
                                    <div className="w-8 text-right font-mono text-neutral-500">#{index + 1}</div>
                                    <div className="flex-1 relative h-12 bg-neutral-800 rounded-full overflow-hidden flex items-center px-4 border border-neutral-700">
                                        <motion.div
                                            className="absolute left-0 top-0 bottom-0 bg-[#FF9900]/80"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(player.score / 10, 100)}%` }} // Normalized score
                                            transition={{ duration: 1 }}
                                        />
                                        <div className="relative z-10 flex justify-between w-full items-center px-4">
                                            <span className="font-bold text-lg flex items-center gap-2 text-white">
                                                <span className="text-2xl">{player.avatar}</span> {player.name}
                                            </span>
                                            <span className="font-mono text-[#FF9900] font-bold text-xl">{player.score} pts</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Recent Activity / Podium (Mock for now, focusing on list) */}
                <div className="bg-black/30 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
                    <h2 className="text-3xl font-bold mb-6">Top Players 🌟</h2>
                    <div className="space-y-4 max-h-[calc(100vh-350px)] overflow-y-auto pr-2 custom-scrollbar">
                        {players.slice(0, 10).map((player, i) => (
                            <div key={player.id} className="flex items-center gap-4 p-4 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 hover:bg-white/5 transition-colors">
                                <div className={`text-2xl font-bold w-8 text-center ${i === 0 ? 'text-[#FF9900]' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-amber-600' : 'text-gray-500'}`}>
                                    {i + 1}
                                </div>
                                <div className="text-3xl">{player.avatar}</div>
                                <div>
                                    <div className="font-bold text-lg text-white">{player.name}</div>
                                    <div className="text-sm text-gray-400">{player.score} points</div>
                                </div>
                            </div>
                        ))}
                        {players.length === 0 && <div className="text-center text-gray-500 mt-10">Waiting for players to join...</div>}
                    </div>
                </div>

            </div>
        </div>
    );
}

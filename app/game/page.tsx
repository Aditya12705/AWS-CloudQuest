
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Camera, Upload, LogOut, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type User = {
    id: string;
    name: string;
    fullName: string;
    avatar: string;
    score: number;
};

type Mission = {
    id: number;
    title: string;
    description: string;
    points: number;
    requiredGesture?: string;
};

export default function GamePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [currentMission, setCurrentMission] = useState<Mission | null>(null);
    const [loading, setLoading] = useState(true);
    const [verifying, setVerifying] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Check session
        const storedUser = localStorage.getItem("campus_quest_user");
        if (!storedUser) {
            router.push("/");
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        fetchMission(parsedUser.id);
    }, [router]);

    const fetchMission = async (userId: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/mission?userId=${userId}`);
            if (res.ok) {
                const data = await res.json();
                setCurrentMission(data.mission);
                if (data.user) {
                    setUser(data.user);
                    localStorage.setItem("campus_quest_user", JSON.stringify(data.user)); // Update local storage score
                }
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to load mission");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("campus_quest_user");
        router.push("/");
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async () => {
        if (!preview || !currentMission || !user) return;

        setVerifying(true);
        const toastId = toast.loading("AI Judge is analyzing your proof...", {
            description: "Checking for required gesture...",
        });

        try {
            const res = await fetch("/api/verify", {
                method: "POST",
                body: JSON.stringify({
                    userId: user.id,
                    missionId: currentMission.id,
                    image: preview, // Base64 image
                }),
            });

            const result = await res.json();

            if (res.ok && result.success) {
                toast.success(`Mission Complete! +${result.points} Points`, { id: toastId });
                setPreview(null);
                fetchMission(user.id); // Get next mission
            } else {
                toast.error("Mission Failed", {
                    description: result.reason || "Verification Failed",
                    id: toastId,
                    duration: 5000
                });
            }
        } catch (error) {
            console.error(error);
            toast.error("Verification error", { id: toastId });
        } finally {
            setVerifying(false);
        }
    };

    // Hydration fix: Prevent rendering until mounted
    if (!mounted) return <div className="flex h-screen items-center justify-center bg-[#232F3E] text-white"><Loader2 className="animate-spin w-10 h-10" /></div>;

    if (loading && !user) return <div className="flex h-screen items-center justify-center bg-[#232F3E] text-white"><Loader2 className="animate-spin w-10 h-10" /></div>;
    if (!user) return null;

    return (
        <div className="min-h-screen pb-20 font-sans">

            {/* BRANDED HEADER */}
            <header className="bg-[#232F3E] text-white p-4 shadow-lg sticky top-0 z-50 border-b border-white/10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <img src="/aws-color.png" alt="AWS" className="h-10 w-auto" />
                        <div className="h-8 w-px bg-white/20" /> {/* Divider */}
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-[#FF9900] to-[#FFCC00] rounded-full flex items-center justify-center text-xl shadow-md text-[#232F3E]">
                                {user.avatar}
                            </div>
                            <div>
                                <h2 className="font-bold text-sm leading-tight text-white">{user.name}</h2>
                                <div className="flex items-center gap-1">
                                    <span className="text-[#FF9900] text-xs font-bold tracking-wide">★ {user.score} XP</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleLogout} className="text-white/60 hover:text-white hover:bg-white/10">
                        <LogOut className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            <main className="max-w-3xl mx-auto p-4 space-y-6 mt-4">
                <AnimatePresence mode="wait">
                    {currentMission ? (
                        <motion.div
                            key={currentMission.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Card className="border-none shadow-xl bg-white dark:bg-[#2D3748] overflow-hidden">
                                <div className="h-2 bg-[#FF9900]" /> {/* Accent Bar */}
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <Badge className="bg-[#232F3E] hover:bg-[#232F3E] text-white mb-2">Current Mission</Badge>
                                        <span className="text-2xl font-bold text-[#FF9900] drop-shadow-sm">{currentMission.points} pts</span>
                                    </div>
                                    <CardTitle className="text-3xl font-extrabold text-[#232F3E] dark:text-white">
                                        {currentMission.title}
                                    </CardTitle>
                                    <CardDescription className="text-base mt-2">
                                        {currentMission.description}
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="space-y-6">
                                    {/* Requirement Warning */}
                                    {currentMission.requiredGesture && (
                                        <div className="relative bg-orange-50 border-l-4 border-[#FF9900] p-4 rounded-r-lg">
                                            <h4 className="font-bold text-[#232F3E] flex items-center gap-2">
                                                ⚠️ Action Required
                                            </h4>
                                            <p className="text-sm text-gray-600 mt-1">
                                                You MUST include a <strong className="text-[#D17D00]">{currentMission.requiredGesture}</strong> in your photo.
                                            </p>
                                        </div>
                                    )}

                                    {/* Camera Area */}
                                    <div
                                        className="group border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl h-80 flex flex-col items-center justify-center relative overflow-hidden bg-gray-50 dark:bg-gray-800 cursor-pointer transition-all hover:bg-gray-100 hover:border-[#FF9900]"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                        />

                                        {preview ? (
                                            <>
                                                <img src={preview} alt="Proof" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <p className="text-white font-bold flex items-center gap-2"><RefreshCw className="w-5 h-5" /> Retake</p>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-center p-6 transition-transform group-hover:scale-105">
                                                <div className="w-16 h-16 bg-[#232F3E] rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
                                                    <Camera className="w-8 h-8" />
                                                </div>
                                                <p className="text-lg font-bold text-[#232F3E] dark:text-white">Tap to Capture</p>
                                                <p className="text-sm text-gray-500">or upload from gallery</p>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>

                                <CardFooter className="pb-6">
                                    <Button
                                        className="w-full h-14 text-xl font-bold bg-[#FF9900] hover:bg-[#E88900] text-white shadow-md active:scale-[0.98] transition-all"
                                        onClick={handleSubmit}
                                        disabled={!preview || verifying}
                                    >
                                        {verifying ? (
                                            <>
                                                <Loader2 className="mr-2 h-6 w-6 animate-spin" /> Verifying...
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="mr-2 h-6 w-6" /> Submit Proof
                                            </>
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    ) : (
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                            <Card className="border-none shadow-xl bg-gradient-to-br from-green-500 to-emerald-700 text-white text-center p-10">
                                <CardHeader>
                                    <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                                        🏆
                                    </div>
                                    <CardTitle className="text-4xl font-bold">All Missions Complete!</CardTitle>
                                    <CardDescription className="text-green-100 text-lg">
                                        You've conquered the Campus Quest. Check the big screen for your final ranking!
                                    </CardDescription>
                                </CardHeader>
                                <CardFooter className="justify-center">
                                    <div className="text-2xl font-bold bg-white/20 px-6 py-3 rounded-full">
                                        Final Score: {user.score}
                                    </div>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

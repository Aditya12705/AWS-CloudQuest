"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion } from "framer-motion";
// import { AWSLogo } from "@/components/ui/aws-logo";

const AVATARS = [
  "🚀", "☁️", "⚡", "🤖", "🦄", "🔥", "💻", "🎓"
];

export default function Lobby() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(false); // Toggle between Register and Login

  // Form State
  const [formData, setFormData] = useState({
    name: "", // Username
    fullName: "",
    email: "",
    linkedin: "",
    avatar: AVATARS[0]
  });

  // Login State
  const [loginEmail, setLoginEmail] = useState("");

  // Persistence Check
  useEffect(() => {
    const storedUser = localStorage.getItem("campus_quest_user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user.email && user.fullName) {
          // Optional: verify with server if user still exists?
          // For now, trust local storage for speed
          toast.info(`Welcome back, ${user.name}!`);
          router.push("/game");
        }
      } catch (e) {
        localStorage.removeItem("campus_quest_user");
      }
    }
  }, [router]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.fullName || !formData.email) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const data = await res.json();
        // Save user info to local storage for persistence
        localStorage.setItem("campus_quest_user", JSON.stringify(data.user));
        toast.success("Welcome to the Quest!");
        router.push("/game");
      } else {
        toast.error("Failed to join. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("campus_quest_user", JSON.stringify(data.user));
        toast.success(`Welcome back, ${data.user.name}!`);
        router.push("/game");
      } else {
        toast.error("User not found. Please register first!");
      }
    } catch (error) {
      toast.error("Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center text-white relative overflow-hidden font-sans selection:bg-[#FF9900] selection:text-white">

      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] left-[20%] w-[60%] h-[60%] bg-[#FF9900]/5 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[0%] right-[0%] w-[50%] h-[50%] bg-[#0073BB]/10 blur-[100px] rounded-full mix-blend-screen" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 p-6 z-10 items-center"
      >

        {/* Left Side: Brand Story */}
        <div className="space-y-8 text-center lg:text-left">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <img src="/aws-color.png" alt="AWS Logo" className="h-20 w-auto mx-auto lg:mx-0 mb-6" />
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Build.</span> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9900] to-[#FFC46D]">Verify.</span> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Win.</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-300 leading-relaxed max-w-lg mx-auto lg:mx-0"
          >
            Enter the <strong>AWS Campus Quest</strong>. Complete real-world cloud challenges, prove your skills with Gemini AI verification, and race your peers to the top of the leaderboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center lg:justify-start gap-4"
          >
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <span className="text-[#FF9900] text-lg">⚡</span>
              <span className="font-medium">Live Challenges</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <span className="text-[#FF9900] text-lg">🤖</span>
              <span className="font-medium">AI Judge</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <span className="text-[#FF9900] text-lg">🏆</span>
              <span className="font-medium">Epic Swag</span>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Login/Register Toggle */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
        >
          <Card className="border border-white/10 shadow-2xl bg-[#161E2D]/80 backdrop-blur-xl text-white overflow-hidden">
            <div className="flex border-b border-white/10">
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-4 font-bold text-sm transition-colors ${!isLogin ? 'bg-[#FF9900]/10 text-[#FF9900]' : 'text-gray-400 hover:text-white'}`}
              >
                NEW BUILDER
              </button>
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-4 font-bold text-sm transition-colors ${isLogin ? 'bg-[#FF9900]/10 text-[#FF9900]' : 'text-gray-400 hover:text-white'}`}
              >
                RESUME QUEST
              </button>
            </div>

            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold">{isLogin ? "Welcome Back" : "Builder Profile"}</CardTitle>
              <CardDescription className="text-gray-400">
                {isLogin ? "Enter your email to resume your session." : "Initialize your session to join the lobby."}
              </CardDescription>
            </CardHeader>

            {isLogin ? (
              <form onSubmit={handleLogin}>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-gray-300">Email Address</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="you@university.edu"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="bg-[#0D141F] border-white/10 focus:border-[#FF9900] focus:ring-[#FF9900]/20 text-white placeholder:text-gray-600"
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#FF9900] to-[#FF8800] hover:from-[#FF8800] hover:to-[#E07700] text-[#232F3E] font-bold text-lg h-12"
                    disabled={loading}
                  >
                    {loading ? "Checking..." : "Resume"}
                  </Button>
                </CardFooter>
              </form>
            ) : (
              <form onSubmit={handleJoin}>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-gray-300">Display Name</Label>
                      <Input
                        id="name"
                        placeholder="e.g. ServerlessSam"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="bg-[#0D141F] border-white/10 focus:border-[#FF9900] focus:ring-[#FF9900]/20 text-white placeholder:text-gray-600"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fullname" className="text-gray-300">Full Name</Label>
                      <Input
                        id="fullname"
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="bg-[#0D141F] border-white/10 focus:border-[#FF9900] focus:ring-[#FF9900]/20 text-white placeholder:text-gray-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@university.edu"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-[#0D141F] border-white/10 focus:border-[#FF9900] focus:ring-[#FF9900]/20 text-white placeholder:text-gray-600"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="linkedin" className="text-gray-300">LinkedIn URL <span className="text-gray-500">(Optional)</span></Label>
                    <Input
                      id="linkedin"
                      placeholder="https://linkedin.com/in/..."
                      value={formData.linkedin}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      className="bg-[#0D141F] border-white/10 focus:border-[#FF9900] focus:ring-[#FF9900]/20 text-white placeholder:text-gray-600"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-gray-300">Select Avatar</Label>
                    <div className="flex flex-wrap gap-2">
                      {AVATARS.map((avatar) => (
                        <button
                          key={avatar}
                          type="button"
                          onClick={() => setFormData({ ...formData, avatar })}
                          className={`w-11 h-11 text-xl rounded-lg flex items-center justify-center transition-all border ${formData.avatar === avatar
                            ? "bg-[#FF9900] border-[#FF9900] text-white scale-110 shadow-[0_0_15px_rgba(255,153,0,0.5)]"
                            : "bg-[#0D141F] border-white/10 hover:border-white/30 text-white hover:bg-white/5"
                            }`}
                        >
                          {avatar}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#FF9900] to-[#FF8800] hover:from-[#FF8800] hover:to-[#E07700] text-[#232F3E] font-bold text-lg h-12 shadow-lg hover:shadow-[#FF9900]/20 transition-all"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-[#232F3E] border-t-transparent rounded-full animate-spin" />
                        Initializing...
                      </span>
                    ) : "Start Quest 🚀"}
                  </Button>
                </CardFooter>
              </form>
            )}

          </Card>
        </motion.div>

      </motion.div>
    </div>
  );
}

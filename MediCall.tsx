import React, { useEffect, useRef, useState } from "react";
import { Camera, VideoOff, Mic, MicOff, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const UserAvatar = ({ name = "User", size = 72 }) => {
  const initials = (name || "")
    .split(" ")
    .map((s) => (s ? s[0] : ""))
    .slice(0, 2)
    .join("");

  const style = {
    width: size,
    height: size,
    borderRadius: 12,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: Math.round(size / 2.6),
    color: "#222",
    background: "linear-gradient(135deg,#f6d365 0%,#fda085 100%)",
    boxShadow: "0 6px 18px rgba(15,15,15,0.08)",
  };

  return <div style={style}>{initials}</div>;
};

export default function MinimalMeet() {
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const userName = "You";
  const aiName = "MediAI";

  const cx = (...parts) => parts.filter(Boolean).join(" ");

  useEffect(() => {
    let mounted = true;

    async function enableCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn("getUserMedia is not supported in this browser.");
        setCamOn(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (!mounted) return;
        streamRef.current = stream;
        if (videoRef.current) {
          try {
            videoRef.current.srcObject = stream;
          } catch (e) {
            videoRef.current.src = window.URL.createObjectURL(stream);
          }
        }
      } catch (e) {
        console.warn("Could not access camera:", e);
        setCamOn(false);
      }
    }

    if (camOn) {
      enableCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        try {
          videoRef.current.srcObject = null;
        } catch (e) {
          videoRef.current.src = "";
        }
      }
    }

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [camOn]);

  const handleToggleMic = () => setMicOn((s) => !s);
  const handleToggleCam = () => setCamOn((s) => !s);
  const handleToggleDarkMode = () => setDarkMode((s) => !s);

  return (
    <div className={cx("min-h-screen flex items-center justify-center p-6", darkMode ? "bg-gray-900 text-white" : "bg-neutral-50 text-neutral-900") }>
      <div className="w-full max-w-5xl mx-auto relative">
        {/* Header with dark mode toggle at top right */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-semibold">MediCall</div>
            <div className="text-sm opacity-70">A clean, minimal video meeting UI</div>
          </div>
          <button onClick={handleToggleDarkMode} aria-label="Toggle dark mode" className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-gray-700 transition">
            <Moon size={20} />
          </button>
        </div>

        {/* Meeting area */}
        <div className="relative rounded-2xl overflow-hidden shadow-lg" style={{ background: darkMode ? "#1f2937" : "#ffffff" }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 items-center">
            {/* User area */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-full max-w-md h-64 md:h-72 rounded-xl bg-neutral-200/60 flex items-center justify-center overflow-hidden relative">
                <AnimatePresence>
                  {camOn ? (
                    <motion.video
                      key="video"
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  ) : (
                    <motion.div
                      key="avatar"
                      className="flex flex-col items-center gap-3"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <UserAvatar name={userName} size={110} />
                      <div className="text-sm opacity-70">{userName}</div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Mic status badge */}
                <div className="absolute top-3 left-3">
                  <div
                    className={cx(
                      "flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-medium",
                      micOn ? "bg-white/70 text-black" : "bg-red-600 text-white"
                    )}
                  >
                    {micOn ? <Mic size={14} /> : <MicOff size={14} />}
                    <span>{micOn ? "Mic On" : "Muted"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-sm opacity-80">You</div>
            </div>

            {/* AI Chatbot area */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-full max-w-md h-64 md:h-72 rounded-xl bg-neutral-200/40 flex items-center justify-center overflow-hidden relative">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-3">
                  <UserAvatar name={aiName} size={110} />
                  <div className="text-sm opacity-70">{aiName}</div>
                </motion.div>
              </div>

              <div className="mt-3 text-sm opacity-80">MediAI</div>
            </div>
          </div>

          {/* Control bar moved slightly lower with transparent blur */}
          <div className="absolute left-1/2 transform -translate-x-1/2 bottom-8">
            <div className="backdrop-blur-sm px-4 py-3 rounded-full flex items-center gap-4 shadow-2xl">
              <button
                onClick={handleToggleCam}
                aria-label="Toggle camera"
                className={cx(
                  "flex items-center justify-center w-12 h-12 rounded-xl transition-transform duration-150 hover:scale-105",
                  camOn ? "bg-white/90" : "bg-red-500"
                )}
              >
                {camOn ? <Camera size={18} /> : <VideoOff size={18} />}
              </button>

              <button
                onClick={handleToggleMic}
                aria-label="Toggle mic"
                className={cx(
                  "flex items-center justify-center w-12 h-12 rounded-xl transition-transform duration-150 hover:scale-105",
                  micOn ? "bg-white/90" : "bg-red-500"
                )}
              >
                {micOn ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

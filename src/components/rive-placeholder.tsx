"use client";

export function RivePlaceholder() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0a0a0f]">
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0">
        <div className="animate-blob absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[80px]" />
        <div className="animate-blob animation-delay-2000 absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[80px]" />
        <div className="animate-blob animation-delay-4000 absolute -right-32 -bottom-32 h-[500px] w-[500px] rounded-full bg-purple-500/20 blur-[80px]" />
      </div>

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Center content */}
      <div className="relative flex flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
          <span className="font-mono text-[11px] text-white/50 tracking-widest uppercase">
            Rive GPU Canvas
          </span>
        </div>
        <p className="text-[13px] text-white/20 max-w-[200px] leading-relaxed">
          Drop your .riv file in{" "}
          <code className="font-mono text-white/30">public/rive/demo.riv</code>
        </p>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.95); }
        }
        .animate-blob { animation: blob 10s ease-in-out infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
}

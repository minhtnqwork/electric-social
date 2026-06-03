import React from 'react';

interface FingerResultProps {
  winnerName: string;
  challenge: string;
  onReplay: () => void;
  onBackToHome: () => void;
}

export default function FingerResult({ winnerName, challenge, onReplay, onBackToHome }: FingerResultProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface relative overflow-hidden select-none">
      
      {/* TopAppBar */}
      <header className="flex justify-between items-center px-margin-mobile h-touch-target w-full z-40 bg-background/50">
        <div className="flex items-center gap-2">
          <button 
            onClick={onBackToHome}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/20 active:scale-95 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-primary">close</span>
          </button>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold">Ngón Tay Định Mệnh</h1>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 flex flex-col items-center justify-center relative px-margin-mobile z-20">
        
        {/* Background decorative elements (Faded fingers) */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none select-none">
          <div className="grid grid-cols-3 gap-16">
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-surface-bright"></div>
          </div>
        </div>

        {/* Result Centerpiece */}
        <div className="relative z-10 flex flex-col items-center text-center animate-scale-up">
          
          {/* Crown Icon */}
          <div className="mb-4">
            <span 
              className="material-symbols-outlined text-primary text-6xl fill-icon animate-bounce"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              workspace_premium
            </span>
          </div>

          {/* Glowing Finger Circle */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-primary-container border-4 border-primary flex items-center justify-center glow-pulse mb-8 transition-transform hover:scale-105 active:scale-95 duration-300">
            <span className="material-symbols-outlined text-on-primary-container text-5xl md:text-6xl">touch_app</span>
          </div>

          <h2 className="font-display-lg text-display-lg text-primary mb-4 font-black tracking-tight">CHÚC MỪNG!</h2>
          
          <div className="bg-surface-overlay/60 backdrop-blur-md p-6 rounded-xl border border-white/10 max-w-sm shadow-2xl">
            <p className="font-question-text text-question-text text-on-surface leading-snug">
              <span className="text-secondary font-extrabold">{winnerName}</span> {challenge}
            </p>
          </div>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="p-margin-mobile space-y-4 mb-8 z-20 max-w-sm mx-auto w-full">
        <button 
          onClick={onReplay}
          className="w-full h-touch-target bg-primary-container text-on-primary-container font-button-text rounded-xl shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer font-bold duration-150"
        >
          <span className="material-symbols-outlined">replay</span>
          CHƠI LẠI
        </button>

        <button 
          onClick={onBackToHome}
          className="w-full h-touch-target border-2 border-outline/30 text-on-surface-variant font-button-text rounded-xl hover:bg-white/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer duration-150 font-bold"
        >
          <span className="material-symbols-outlined">home</span>
          VỀ TRANG CHỦ
        </button>
      </footer>

      {/* Visual Backdrop vignette overlay */}
      <div className="fixed inset-0 pointer-events-none vignette z-0"></div>
    </div>
  );
}

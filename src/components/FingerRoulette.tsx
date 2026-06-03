import React, { useState, useEffect, useRef } from 'react';
import { ActiveScreen, TouchPosition } from '../types';
import { FINGER_CHALLENGE_NAMES, FINGER_CHALLENGE_TASKS } from '../data';

interface FingerRouletteProps {
  onBackToHome: () => void;
  onFinishGame: (winnerName: string, challenge: string) => void;
}

const HUES = [24, 145, 200, 280, 330, 45, 90, 180, 220, 310];

export default function FingerRoulette({ onBackToHome, onFinishGame }: FingerRouletteProps) {
  // Real touch points inside the arena
  const [touches, setTouches] = useState<TouchPosition[]>([]);
  // Use simulated points for desktop fallback
  const [isSimulationMode, setIsSimulationMode] = useState<boolean>(true);
  
  // Countdown states
  const [countdown, setCountdown] = useState<number>(3);
  const [isCounting, setIsCounting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Mọi người đặt/nhấp ngón tay lên màn hình');
  const [statusSubMessage, setStatusSubMessage] = useState<string>('Yêu cầu ít nhất 2 ngón tay');
  const [chosenId, setChosenId] = useState<string | number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Generate a random position inside container
  const getRandomPosition = () => {
    if (!containerRef.current) return { x: 150, y: 150 };
    const rect = containerRef.current.getBoundingClientRect();
    const padding = 60;
    return {
      x: padding + Math.random() * (rect.width - padding * 2),
      y: padding + Math.random() * (rect.height - padding * 2),
    };
  };

  // Safe color allocation
  const getUniqueColor = (index: number) => {
    const hue = HUES[index % HUES.length];
    return `hsl(${hue}, 95%, 65%)`;
  };

  // Spawn simulated touches for PC users instantly so they can test the roulette experience
  const addSimulatedFinger = () => {
    const pos = getRandomPosition();
    const newId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const colorIdx = touches.length;
    const mockName = FINGER_CHALLENGE_NAMES[Math.floor(Math.random() * FINGER_CHALLENGE_NAMES.length)];
    const newTouch: TouchPosition = {
      id: newId,
      x: pos.x,
      y: pos.y,
      color: getUniqueColor(colorIdx),
      label: mockName,
      isSimulated: true,
    };
    setTouches((prev) => [...prev, newTouch]);
  };

  const clearSimulatedFingers = () => {
    setTouches([]);
    setChosenId(null);
    setIsCounting(false);
    setCountdown(3);
  };

  // Track finger quantity to handle countdown trigger
  useEffect(() => {
    const fingerCount = touches.length;

    if (fingerCount >= 2) {
      if (!isCounting && chosenId === null) {
        setIsCounting(true);
        setCountdown(3);
        setStatusMessage('GIỮ NGUYÊN TAY...');
        setStatusSubMessage('Bắt đầu đếm ngược');
      }
    } else {
      // If someone lifted their finger during countdown
      if (chosenId === null) {
        setIsCounting(false);
        setCountdown(3);
        setChosenId(null);
        setStatusMessage('Mọi người đặt/nhấp ngón tay lên màn hình');
        setStatusSubMessage('Yêu cầu ít nhất 2 ngón tay');
      }
    }
  }, [touches, isCounting, chosenId]);

  // Countdown timer effect
  useEffect(() => {
    if (isCounting && countdown > 0) {
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownIntervalRef.current!);
            triggerRouletteSelection();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [isCounting, countdown]);

  // Execute random roulette selection with rapid cycling animation
  const triggerRouletteSelection = () => {
    if (touches.length === 0) return;
    setIsCounting(false);
    setStatusMessage('QUYẾT ĐỊNH MỆNH...');
    setStatusSubMessage('Đang quét...');

    let cycleCount = 0;
    const maxCycles = 12;
    const intervalTime = 120;

    const cycleInterval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * touches.length);
      setChosenId(touches[randomIndex].id);
      cycleCount++;

      if (cycleCount >= maxCycles) {
        clearInterval(cycleInterval);
        
        // Pick final winner and challenge
        const finalWinnerObj = touches[Math.floor(Math.random() * touches.length)];
        setChosenId(finalWinnerObj.id);
        setStatusMessage('ĐÃ CHỌN ĐƯỢC!');
        setStatusSubMessage(`${finalWinnerObj.label || 'Một bạn'} nhận challenge!`);

        // Proceed to results
        setTimeout(() => {
          const winnerLabel = finalWinnerObj.label || FINGER_CHALLENGE_NAMES[Math.floor(Math.random() * FINGER_CHALLENGE_NAMES.length)];
          const randomChallenge = FINGER_CHALLENGE_TASKS[Math.floor(Math.random() * FINGER_CHALLENGE_TASKS.length)];
          onFinishGame(winnerLabel, randomChallenge);
        }, 1500);
      }
    }, intervalTime);
  };

  // Real Touch Events Handling directly on the canvas to support genuine multi-touch
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (chosenId !== null) return; // Prevent change after selected
    setIsSimulationMode(false); // Switch to real touch mode

    const rect = e.currentTarget.getBoundingClientRect();
    const currentTouches: TouchPosition[] = Array.from(e.touches as any).map((t: any, idx) => {
      return {
        id: t.identifier,
        x: t.clientX - rect.left,
        y: t.clientY - rect.top,
        color: getUniqueColor(idx),
        label: `Bạn #${idx + 1}`,
        isSimulated: false,
      };
    });

    setTouches(currentTouches);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (chosenId !== null) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const currentTouches: TouchPosition[] = Array.from(e.touches as any).map((t: any, idx) => {
      return {
        id: t.identifier,
        x: t.clientX - rect.left,
        y: t.clientY - rect.top,
        color: getUniqueColor(idx),
        label: `Bạn #${idx + 1}`,
        isSimulated: false,
      };
    });

    setTouches(currentTouches);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (chosenId !== null) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const currentTouches: TouchPosition[] = Array.from(e.touches as any).map((t: any, idx) => {
      return {
        id: t.identifier,
        x: t.clientX - rect.left,
        y: t.clientY - rect.top,
        color: getUniqueColor(idx),
        label: `Bạn #${idx + 1}`,
        isSimulated: false,
      };
    });

    setTouches(currentTouches);
  };

  // Click-to-add handling inside canvas for PC/Desktop simulated testing
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isSimulationMode) return;
    if (chosenId !== null) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if clicked close to an existing simulated touch; if so, remove it!
    const existingIndex = touches.findIndex((t) => {
      const distance = Math.sqrt(Math.pow(t.x - clickX, 2) + Math.pow(t.y - clickY, 2));
      return distance < 45;
    });

    if (existingIndex !== -1) {
      setTouches((prev) => prev.filter((_, i) => i !== existingIndex));
    } else {
      // Add new simulated touch point
      const newId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      const colorIdx = touches.length;
      const mockName = FINGER_CHALLENGE_NAMES[colorIdx % FINGER_CHALLENGE_NAMES.length];
      const newTouch: TouchPosition = {
        id: newId,
        x: clickX,
        y: clickY,
        color: getUniqueColor(colorIdx),
        label: mockName,
        isSimulated: true,
      };
      setTouches((prev) => [...prev, newTouch]);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-surface-container-lowest text-on-surface relative overflow-hidden select-none">
      
      {/* Header AppBar */}
      <header className="flex justify-between items-center px-margin-mobile h-touch-target w-full z-40 bg-surface border-b border-white/10 shrink-0">
        <button 
          onClick={onBackToHome}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/20 active:scale-95 transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-primary">close</span>
        </button>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold">Ngón Tay Định Mệnh</h1>
        <div className="w-10"></div>
      </header>

      {/* Touchpad Interactive Canvas */}
      <main 
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleCanvasClick}
        className="flex-grow w-full relative touch-none overflow-hidden flex flex-col items-center justify-center p- gutter bg-gradient-to-b from-surface-container-low to-surface-container-lowest cursor-crosshair"
      >
        
        {/* Instruction overlay centerpiece */}
        <div className="z-20 flex flex-col items-center justify-center text-center max-w-xs pointer-events-none select-none">
          <div className="relative flex items-center justify-center mb-8">
            {/* SVG Countdown Ring */}
            <svg className="w-32 h-32 transform -rotate-90">
              <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="54" stroke="currentColor" strokeWidth="8"></circle>
              <circle 
                className="text-primary-container transition-all duration-300" 
                cx="64" 
                cy="64" 
                fill="transparent" 
                r="54" 
                stroke="currentColor" 
                strokeWidth="8"
                strokeDasharray="339.3"
                strokeDashoffset={isCounting ? (339.3 * (3 - countdown)) / 3 : 339.3 * 0.25}
                strokeLinecap="round"
              ></circle>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-display-lg text-display-lg font-extrabold text-primary animate-pulse">
                {isCounting ? countdown : touches.length}
              </span>
            </div>
          </div>
          
          <p className="font-question-text text-question-text text-on-surface leading-tight px-4">
            {statusMessage}
          </p>
          <div className="mt-4 px-4 py-2 bg-surface-container-high/60 backdrop-blur-md rounded-full border border-white/10 shadow-lg">
            <span className="font-label-bold text-[12px] text-secondary uppercase tracking-widest">{statusSubMessage}</span>
          </div>
        </div>

        {/* Ambient background particles and custom elements */}
        <div className="absolute inset-0 pointer-events-none opacity-25 flex items-center justify-center">
          <div className="grid grid-cols-3 gap-16 select-none opacity-10">
            {[...Array(6)].map((_, idx) => (
              <div key={idx} className="w-18 h-18 rounded-full border-2 border-dashed border-surface-bright flex items-center justify-center">
                <span className="material-symbols-outlined text-surface-bright text-2xl">touch_app</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Interactive Touch Points */}
        {touches.map((touch) => {
          const isChosen = chosenId === touch.id;
          return (
            <div 
              key={touch.id}
              style={{
                position: 'absolute',
                left: `${touch.x}px`,
                top: `${touch.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="z-30 pointer-events-none transition-all duration-75"
            >
              {/* Outer pulsing color halo */}
              <div 
                style={{ 
                  borderColor: touch.color, 
                  boxShadow: isChosen 
                    ? `0 0 45px ${touch.color}, 0 0 90px ${touch.color}` 
                    : `0 0 25px ${touch.color}50` 
                }}
                className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all ${
                  isChosen ? 'scale-125 animate-bounce' : 'animate-pulse'
                }`}
              >
                <div 
                  style={{ backgroundColor: `${touch.color}20` }}
                  className="w-20 h-20 rounded-full flex items-center justify-center border border-white/20"
                >
                  <div 
                    style={{ backgroundColor: touch.color }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform ${
                      isChosen ? 'scale-110' : ''
                    }`}
                  >
                    <span 
                      className={`material-symbols-outlined text-surface font-bold text-2xl ${
                        isChosen ? 'fill-icon text-on-primary font-black' : 'text-on-primary'
                      }`}
                    >
                      {isChosen ? 'workspace_premium' : 'touch_app'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Name indicator label above touch point */}
              <div className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-surface-overlay/90 backdrop-blur-sm border border-white/10 px-3 py-1 rounded-md text-xs font-bold text-center opacity-90 whitespace-nowrap shadow-md">
                <span style={{ color: touch.color }}>{touch.label || 'TAY'}</span>
              </div>
            </div>
          );
        })}
      </main>

      {/* Floating simulator utilities bar for PC previews */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-40 bg-surface-card/90 backdrop-blur-xl border border-white/10 p-4 rounded-xl flex items-center gap-3 shadow-2xl max-w-[90%] pointer-events-auto">
        <div className="flex flex-col text-left mr-2 min-w-[120px]">
          <span className="font-bold text-[12px] text-primary uppercase tracking-wider">Hỗ Trợ Máy Tính</span>
          <span className="text-[10px] text-on-surface-variant leading-tight">Nhấp màn hình để thêm/bớt tay</span>
        </div>
        
        <button 
          onClick={addSimulatedFinger}
          disabled={chosenId !== null || touches.length >= 10}
          className="px-3 h-10 text-[12px] bg-primary text-background font-bold rounded-lg hover:brightness-110 active:scale-95 transition-transform flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed uppercase"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span>
          Thêm tay
        </button>

        <button 
          onClick={clearSimulatedFingers}
          className="px-3 h-10 text-[12px] bg-white/10 text-on-surface font-semibold rounded-lg hover:bg-white/20 active:scale-95 transition-transform flex items-center gap-1 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">delete</span>
          Xóa hết
        </button>
      </div>

      {/* Vignette ambient layout backdrop */}
      <div className="fixed inset-0 pointer-events-none vignette z-10"></div>
    </div>
  );
}

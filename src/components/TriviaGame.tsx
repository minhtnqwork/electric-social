import React, { useState, useEffect, useRef } from 'react';
import { TriviaQuestion, TriviaSession } from '../types';
import { TRIVIA_QUESTIONS } from '../data';

interface TriviaGameProps {
  onBackToHome: () => void;
  onFinishQuiz: (score: number, answers: { [key: number]: number }) => void;
}

export default function TriviaGame({ onBackToHome, onFinishQuiz }: TriviaGameProps) {
  // Setup questions list
  const [questions] = useState<TriviaQuestion[]>(() => {
    // Return all questions
    return TRIVIA_QUESTIONS;
  });

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [score, setScore] = useState<number>(0);

  // 15 seconds timer
  const [secondsLeft, setSecondsLeft] = useState<number>(15);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentQuestion = questions[currentIdx];

  // Start timer on question load
  useEffect(() => {
    setSecondsLeft(15);
    setSelectedOption(null);
    setIsAnswered(false);

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIdx]);

  const handleTimeOut = () => {
    setIsAnswered(true);
    // Timeout is marked as -1 (no option selected)
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: -1 }));
    
    // Auto advance after 2 seconds
    setTimeout(() => {
      advanceNext();
    }, 2500);
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered) return;

    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedOption(optionIndex);
    setIsAnswered(true);

    const isCorrect = optionIndex === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));

    // Auto advance after short review window
    setTimeout(() => {
      advanceNext();
    }, 2000);
  };

  const handleSkip = () => {
    if (isAnswered) return;

    if (timerRef.current) clearInterval(timerRef.current);

    setIsAnswered(true);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: -1 }));
    advanceNext();
  };

  const advanceNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      // Finished all 10 questions! Trigger complete
      onFinishQuiz(score + (selectedOption === currentQuestion.correctIndex ? 1 : 0), {
        ...answers,
        [currentQuestion.id]: selectedOption ?? -1
      });
    }
  };

  const percentageProgress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface select-none relative overflow-x-hidden">
      
      {/* TopAppBar */}
      <header className="flex justify-between items-center h-14 px-margin-mobile w-full z-40 bg-surface fixed top-0 border-b border-white/5 shadow-md">
        <button 
          onClick={onBackToHome}
          className="hover:opacity-80 active:scale-95 transition-all flex items-center p-1 cursor-pointer rounded-full"
        >
          <span className="material-symbols-outlined text-primary text-[32px]">arrow_back</span>
        </button>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold">Trivia</h1>
        <button className="hover:opacity-80 active:scale-95 transition-all flex items-center p-1 cursor-pointer rounded-full">
          <span className="material-symbols-outlined text-primary text-[32px]">settings</span>
        </button>
      </header>

      {/* Main Canvas Container */}
      <main className="flex-1 w-full max-w-md mx-auto px-margin-mobile pt-20 pb-28 flex flex-col items-center">
        
        {/* Progress Bar Section */}
        <div className="w-full mb-6">
          <div className="flex justify-between items-end mb-2">
            <span className="font-label-bold text-sm text-on-surface-variant">Câu {currentIdx + 1}/{questions.length}</span>
            <span className="font-label-bold text-sm text-primary">Tiến trình</span>
          </div>
          <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden inner-glow">
            <div 
              style={{ width: `${percentageProgress}%` }}
              className="h-full bg-primary-container transition-all duration-300"
            />
          </div>
        </div>

        {/* Timer Countdown Circle */}
        <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
          {/* Progress Ring SVG */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="54" stroke="currentColor" strokeWidth="8" />
            <circle 
              className={`transition-all duration-1000 ${
                secondsLeft <= 4 ? 'text-error-red animate-pulse' : 'text-primary-container'
              }`} 
              cx="64" 
              cy="64" 
              fill="transparent" 
              r="54" 
              stroke="currentColor" 
              strokeWidth="8"
              strokeDasharray="339.3"
              strokeDashoffset={(339.3 * (15 - secondsLeft)) / 15}
              strokeLinecap="round"
            />
          </svg>
          <div className="z-10 bg-surface-card w-24 h-24 rounded-full flex flex-col items-center justify-center timer-glow inner-glow">
            <span className="font-display-lg text-[36px] font-extrabold text-primary leading-none">
              {secondsLeft}
            </span>
            <span className="font-label-bold text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Giây</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="w-full bg-surface-overlay p-6 rounded-xl border border-white/10 mb-6 inner-glow text-center min-h-[140px] flex items-center justify-center shadow-lg relative overflow-hidden">
          <p className="font-question-text text-question-text text-on-surface z-10 leading-relaxed md:text-xl">
            {currentQuestion.question}
          </p>
          <div className="absolute top-[10%] left-[-15%] w-48 h-48 bg-primary/5 blur-[80px] rounded-full pointer-events-none" />
        </div>

        {/* Answers Selection Grid */}
        <div className="w-full grid grid-cols-1 gap-4">
          {currentQuestion.options.map((option, index) => {
            const prefix = String.fromCharCode(65 + index); // A, B, C, D
            const isCorrectAnswer = index === currentQuestion.correctIndex;
            const isSelected = selectedOption === index;
            
            // Layout classes based on state validation
            let buttonClass = "bg-surface-container-high hover:bg-surface-bright text-on-surface border-transparent";
            let prefixClass = "bg-surface-container-highest text-primary font-extrabold";
            let checkIcon = "radio_button_unchecked";
            let iconColor = "text-surface-variant";

            if (isAnswered) {
              if (isCorrectAnswer) {
                // Correct answer glows green
                buttonClass = "bg-tertiary-container/20 border-tertiary text-tertiary shadow-[0_0_15px_rgba(39,200,110,0.3)]";
                prefixClass = "bg-tertiary text-background font-extrabold";
                checkIcon = "check_circle";
                iconColor = "text-tertiary";
              } else if (isSelected) {
                // User picked wrong choice
                buttonClass = "bg-error-container/20 border-error-red text-error animate-shake shadow-[0_0_15px_rgba(231,76,60,0.3)]";
                prefixClass = "bg-error-red text-white font-extrabold";
                checkIcon = "cancel";
                iconColor = "text-error-red";
              } else {
                // Unselected, other option
                buttonClass = "opacity-40 bg-surface-container-high border-transparent text-on-surface-variant";
                prefixClass = "bg-surface-container-highest text-on-surface-variant font-bold";
              }
            }

            return (
              <button
                key={index}
                disabled={isAnswered}
                onClick={() => handleSelectOption(index)}
                className={`w-full h-touch-target rounded-xl px-5 border-2 flex items-center justify-between active:scale-98 transition-all duration-200 cursor-pointer group text-left ${buttonClass}`}
              >
                <div className="flex items-center">
                  <span className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 group-hover:scale-105 transition-transform ${prefixClass}`}>
                    {prefix}
                  </span>
                  <span className="font-button-text text-sm md:text-base font-semibold leading-tight">
                    {option}
                  </span>
                </div>
                <span className={`material-symbols-outlined text-2xl ${iconColor}`} style={{ fontVariationSettings: isAnswered && (isCorrectAnswer || isSelected) ? "'FILL' 1" : "" }}>
                  {checkIcon}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer actions bar */}
        <div className="mt-8 mb-6 w-full flex justify-center">
          <button 
            onClick={handleSkip}
            disabled={isAnswered}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-white/5 active:scale-95 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-lg">fast_forward</span>
            <span className="font-label-bold text-xs tracking-widest uppercase">Skip</span>
          </button>
        </div>
      </main>

      {/* Visual background textures */}
      <div className="fixed inset-0 pointer-events-none vignette z-0"></div>
    </div>
  );
}

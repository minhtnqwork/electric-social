import React from 'react';
import { TRIVIA_QUESTIONS } from '../data';

interface QuizReviewProps {
  score: number;
  answers: { [key: number]: number };
  onReplay: () => void;
  onBackToHome: () => void;
}

export default function QuizReview({ score, answers, onReplay, onBackToHome }: QuizReviewProps) {
  const totalQuestions = TRIVIA_QUESTIONS.length;

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest text-on-surface select-none relative overflow-x-hidden">
      
      {/* TopAppBar */}
      <header className="bg-surface border-b border-white/10 shadow-md flex justify-between items-center w-full px-margin-mobile z-40 fixed top-0 h-[56px]">
        <div className="flex items-center gap-2">
          <button 
            onClick={onBackToHome}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/20 active:scale-95 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-primary">close</span>
          </button>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-extrabold text-primary">GameMix</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer p-1 bg-surface-container/30 rounded-full" data-icon="share">share</span>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow pt-[72px] pb-[160px] px-margin-mobile max-w-2xl mx-auto w-full">
        
        {/* Header Section */}
        <section className="mt-6 text-center animate-scale-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container/25 text-primary mb-4 glow-pulse">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>celebration</span>
          </div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mb-2 font-extrabold">Kết thúc buổi chơi</h2>
          <p className="text-on-surface-variant font-body-lg text-sm md:text-base">
            {score >= 8 ? 'Tuyệt vời! Nhóm mình rất am hiểu đấy!' : score >= 5 ? 'Khá tốt! Hãy luyện tập thêm nhé!' : 'Ủa cứu! Đồng bọn cần trau dồi kiến thức thêm thôi!'}
          </p>
        </section>

        {/* Score Ring Section */}
        <section className="mt-8">
          <div className="bg-surface-card border border-white/5 rounded-xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-xl">
            {/* Circular Progress Gauge */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-surface-bright" cx="96" cy="96" fill="transparent" r="84" stroke="currentColor" strokeWidth="8" />
                <circle 
                  className="text-primary-container" 
                  cx="96" 
                  cy="96" 
                  fill="transparent" 
                  r="84" 
                  stroke="currentColor" 
                  strokeDasharray="527.7" 
                  strokeDashoffset={527.7 - (527.7 * score) / totalQuestions} 
                  strokeLinecap="round" 
                  strokeWidth="8" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display-lg text-[44px] font-black text-primary leading-none">{score}/{totalQuestions}</span>
                <span className="font-label-bold text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Câu đúng</span>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[50px] rounded-full pointer-events-none" />
          </div>
        </section>

        {/* Question Review Section */}
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline-lg-mobile text-lg text-on-surface font-extrabold">Chi tiết vòng đấu</h3>
            <span className="text-on-surface-variant font-label-bold text-xs uppercase tracking-widest bg-surface-container px-3 py-1 rounded-full border border-white/5">{totalQuestions} Câu hỏi</span>
          </div>
          
          <div className="space-y-card-gap">
            {TRIVIA_QUESTIONS.map((question, index) => {
              const userAnswerIndex = answers[question.id] ?? -1;
              const isCorrect = userAnswerIndex === question.correctIndex;

              return (
                <div 
                  key={question.id} 
                  className="bg-surface-bright border border-white/5 rounded-xl p-5 flex items-start gap-4 shadow-md hover:bg-surface-overlay transition-colors"
                >
                  <div className="flex-shrink-0 mt-1">
                    {isCorrect ? (
                      <span className="material-symbols-outlined text-tertiary select-none text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    ) : (
                      <span className="material-symbols-outlined text-error-red select-none text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                    )}
                  </div>
                  
                  <div className="flex-grow">
                    <p className="font-question-text text-[15px] text-on-surface font-bold leading-relaxed mb-3">
                      {index + 1}. {question.question}
                    </p>
                    
                    <div className="flex flex-col gap-2">
                      {isCorrect ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-tertiary/10 text-tertiary border border-tertiary/20 font-semibold text-xs whitespace-nowrap">
                            Đáp án: {question.options[question.correctIndex]}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2 items-center text-xs">
                          {userAnswerIndex === -1 ? (
                            <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant border border-white/5 font-semibold">
                              Bạn đã bỏ qua (Skip)
                            </span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-on-surface-variant text-[11px] font-semibold">Bạn chọn:</span>
                              <span className="px-3 py-1 rounded-full bg-error-container/20 text-error border border-error-container/40 font-semibold">
                                {question.options[userAnswerIndex]}
                              </span>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-on-surface-variant text-[11px] font-semibold">Đáp án đúng:</span>
                            <span className="px-3 py-1 rounded-full bg-tertiary-container/20 text-tertiary border border-tertiary-container/30 font-semibold">
                              {question.options[question.correctIndex]}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Fixed Action Bar at bottom */}
      <div className="fixed bottom-0 left-0 w-full bg-surface-container-low/95 backdrop-blur-xl border-t border-white/5 p-margin-mobile flex flex-col gap-3 z-50">
        <div className="max-w-md mx-auto w-full flex flex-col gap-3">
          <button 
            onClick={onReplay}
            className="w-full h-touch-target bg-primary-container text-on-primary-container font-button-text rounded-xl shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer font-bold duration-150"
          >
            <span className="material-symbols-outlined">replay</span>
            Chơi lại
          </button>
          <button 
            onClick={onBackToHome}
            className="w-full h-touch-target border-2 border-primary text-primary font-button-text rounded-xl hover:bg-white/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer font-bold duration-150"
          >
            <span className="material-symbols-outlined">home</span>
            Về trang chủ
          </button>
        </div>
      </div>

      {/* Ambient backgrounds */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden opacity-20 vignette">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-container/30 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-tertiary-container/20 blur-[100px] rounded-full" />
      </div>
    </div>
  );
}

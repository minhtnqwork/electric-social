import React from 'react';
import { ActiveScreen } from '../types';
import { SupabaseHealth } from '../supabaseClient';

interface HomeProps {
  onSelectScreen: (screen: ActiveScreen) => void;
  onShowHistory?: () => void;
  dbStatus?: SupabaseHealth | null;
  onOpenSqlSetup?: () => void;
}

export default function Home({ onSelectScreen, onShowHistory, dbStatus, onOpenSqlSetup }: HomeProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface relative overflow-x-hidden">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 flex justify-between items-center px-margin-mobile h-touch-target">
        <div className="flex items-center gap-3 active:scale-95 transition-transform cursor-pointer">
          <span className="material-symbols-outlined text-primary text-2xl">menu</span>
          <h1 className="font-display-lg text-headline-lg-mobile tracking-tighter text-primary font-extrabold uppercase">PLAYGROUND</h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onShowHistory}
            className="material-symbols-outlined text-on-surface-variant hover:text-primary active:scale-95 transition-transform p-1 cursor-pointer bg-surface-container/30 rounded-full"
            title="Lịch sử chơi"
          >
            history
          </button>
        </div>
      </header>

      {/* Content Canvas */}
      <main className="flex-grow pt-20 pb-32 px-margin-mobile max-w-2xl mx-auto w-full flex flex-col justify-start">
        {/* Supabase Status Banner */}
        {dbStatus && (!dbStatus.historyTableOk || !dbStatus.leaderboardTableOk) && (
          <div className="mb-6 bg-red-400/10 border border-red-400/25 rounded-2xl p-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in shrink-0">
            <div className="flex gap-2.5 items-start">
              <span className="material-symbols-outlined text-red-400 text-lg shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>database</span>
              <div className="space-y-1">
                <p className="font-extrabold text-sm text-red-300">Database Supabase chưa được thiết lập bảng!</p>
                <p className="text-on-surface-variant leading-relaxed">
                  Cần khởi tạo cấu trúc bảng để lưu trữ trò chơi. Nhấp vào nút bên cạnh để lấy mã SQL, dán vào phần <strong className="text-on-surface">SQL Editor</strong> trên Supabase của bạn và chạy (Run).
                </p>
              </div>
            </div>
            {onOpenSqlSetup && (
              <button
                onClick={onOpenSqlSetup}
                className="bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 font-black uppercase px-3.5 py-2.5 rounded-xl active:scale-95 text-[10px] tracking-wider transition-all cursor-pointer whitespace-nowrap self-end sm:self-center"
              >
                Lấy SQL Tạo Bảng
              </button>
            )}
          </div>
        )}

        {/* Hero Section */}
        <section className="py-8 text-center animate-fade-in">
          <div className="inline-block px-4 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4 shadow-[0_0_15px_rgba(255,190,112,0.1)]">
            <span className="text-primary font-label-bold text-xs tracking-widest uppercase">Social Lubricant</span>
          </div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:text-headline-lg mb-4 text-on-surface font-extrabold leading-tight">
            Board Game Online cho nhóm bạn - Chơi ngay trong 60s
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mx-auto leading-relaxed">
            Xóa tan bầu không khí ngượng ngùng. Kết nối tức thì qua những trò chơi kịch tính và vui nhộn cùng đồng bọn.
          </p>
        </section>

        {/* Bento Grid Game Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-card-gap mt-4">
          {/* Trivia Card */}
          <div 
            onClick={() => onSelectScreen(ActiveScreen.TRIVIA_PLAY)}
            className="relative group h-80 rounded-xl overflow-hidden glass-card transition-all duration-300 active:scale-98 hover:ring-2 hover:ring-primary/50 cursor-pointer shadow-lg"
          >
            <div className="absolute inset-0 z-0">
              <img 
                className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-500" 
                alt="Trivia Game" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4XQ5ST-nRnmI9-yhfn3SQlfS0CDyVj292YU68atTDYpGHbcr0H3Om4wHA4g8M4EY8X9ZKLhUfZCPjPG0PSAifUWZ6biImpcXQHWTOJ_bNp5UiaCi2zjTy9s-iPyr8eEsMEyP0qTZoefGOA08VW-C3CttCO0PeshdF5cRo5ypq932CpJzVVI1whk8ZyfDlJSGNOro9S28s8dyiyaZ-KFULOfOZKeqqNkwEXNyR7NaME20pBXDuCmWQhIsAV6X_iVW7hmMtIyzdWB-m"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10"></div>
            <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
              <div className="flex items-center justify-between mb-2">
                <span className="material-symbols-outlined text-primary text-4xl fill-icon" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                <span className="bg-primary/20 text-primary border border-primary/30 font-label-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">HOT</span>
              </div>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-primary mb-1">Trivia</h3>
              <p className="text-body-lg text-on-surface-variant text-sm">Thách thức kiến thức tổng hợp cùng bạn bè</p>
            </div>
          </div>

          {/* Finger Roulette Card */}
          <div 
            onClick={() => onSelectScreen(ActiveScreen.FINGER_ROULETTE)}
            className="relative group h-80 rounded-xl overflow-hidden glass-card transition-all duration-300 active:scale-98 hover:ring-2 hover:ring-secondary/50 cursor-pointer shadow-lg"
          >
            <div className="absolute inset-0 z-0">
              <img 
                className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-500" 
                alt="Finger Roulette" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAdrbtVRRMzIof8VYZPhiJMvdaWu70gc5kKoDA65eoR_POWPqaX64ZsxWPpW7KgPMCEBJR8aDzotYjZj6mqcEo9ap9s17vjwT0GhKRNn4_9bAp5e-KMeedfvtj1QaAJbdontPeg9Y6Vn120HMVhsH5nRJ0PBBJ1l_Rx5QaLotPc6Q-BihQVBxdprlvRYOgcQx5KSD4VJjmvUZT1hwUjwmdridk1s-MkCPSt0WElDd2X5rlndMesxpwdXwEmLAPEhKzaKY4Dl4L2O-TU"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10"></div>
            <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
              <div className="flex items-center justify-between mb-2">
                <span className="material-symbols-outlined text-secondary text-4xl fill-icon" style={{ fontVariationSettings: "'FILL' 1" }}>touch_app</span>
                <span className="bg-secondary/20 text-secondary border border-secondary/30 font-label-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">CLASSIC</span>
              </div>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-secondary mb-1">Ngón Tay Định Mệnh</h3>
              <p className="text-body-lg text-on-surface-variant text-sm">Chạm cùng nhau để chọn người chịu phạt</p>
            </div>
          </div>

          {/* Featured CTA Button */}
          <div className="sm:col-span-2 pt-4">
            <button 
              onClick={() => onSelectScreen(Math.random() > 0.5 ? ActiveScreen.TRIVIA_PLAY : ActiveScreen.FINGER_ROULETTE)}
              className="w-full h-touch-target bg-primary-container text-on-primary-container font-button-text rounded-xl flex items-center justify-center gap-3 glow-pulse active:scale-95 transition-all cursor-pointer font-bold duration-200 hover:brightness-110"
            >
              BẮT ĐẦU CHƠI NGAY
              <span className="material-symbols-outlined">rocket_launch</span>
            </button>
          </div>
        </div>

        {/* Social Proof/Stats */}
        <section className="mt-12 py-6 border-t border-white/10 flex justify-around">
          <div className="text-center">
            <div className="text-primary font-extrabold text-2xl tracking-tight">50k+</div>
            <div className="text-on-surface-variant font-label-bold text-[10px] uppercase tracking-widest mt-1">Người chơi</div>
          </div>
          <div className="text-center border-x border-white/10 px-8">
            <div className="text-primary font-extrabold text-2xl tracking-tight">12</div>
            <div className="text-on-surface-variant font-label-bold text-[10px] uppercase tracking-widest mt-1">Trò chơi</div>
          </div>
          <div className="text-center">
            <div className="text-primary font-extrabold text-2xl tracking-tight">4.9/5</div>
            <div className="text-on-surface-variant font-label-bold text-[10px] uppercase tracking-widest mt-1">Đánh giá</div>
          </div>
        </section>
      </main>

      {/* Visual Backdrop vignette overlay */}
      <div className="fixed inset-0 pointer-events-none vignette z-0"></div>
    </div>
  );
}

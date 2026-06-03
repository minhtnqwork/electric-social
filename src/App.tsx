/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ActiveScreen } from './types';
import Home from './components/Home';
import FingerRoulette from './components/FingerRoulette';
import FingerResult from './components/FingerResult';
import TriviaGame from './components/TriviaGame';
import QuizReview from './components/QuizReview';
import { 
  getHistoryFromSupabase, 
  saveHistoryToSupabase, 
  clearHistoryFromSupabase, 
  getLeaderboardFromSupabase, 
  upsertLeaderboardScore, 
  checkSupabaseHealth,
  SUPABASE_SQL_SETUP,
  SupabaseHealth,
  DBLeaderboardRecord, 
  DBHistoryRecord 
} from './supabaseClient';

interface HistoryRecord {
  id: string;
  type: 'ROULETTE' | 'TRIVIA';
  timestamp: string;
  scoreText: string;
  detail: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'GAMES' | 'SOCIAL' | 'LEADERBOARD' | 'PROFILE'>('GAMES');
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>(ActiveScreen.HOME);
  
  // Game session states
  const [rouletteWinner, setRouletteWinner] = useState<string>('');
  const [rouletteChallenge, setRouletteChallenge] = useState('');
  const [triviaScore, setTriviaScore] = useState<number>(0);
  const [triviaAnswers, setTriviaAnswers] = useState<{ [key: number]: number }>({});
  
  // Game history records
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);

  // Player profile options
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('social_play_name') || 'Minh Hiếu';
  });
  const [playerTag, setPlayerTag] = useState<string>('Thần Bài Đêm Nay');

  // Supabase states
  const [liveLeaderboard, setLiveLeaderboard] = useState<any[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState<boolean>(false);
  const [totalTriviaPlayed, setTotalTriviaPlayed] = useState<number>(() => {
    return Number(localStorage.getItem('trivia_total_played') || '10');
  });
  const [totalCorrectAnswers, setTotalCorrectAnswers] = useState<number>(() => {
    return Number(localStorage.getItem('trivia_correct_answers') || '80');
  });

  // Database diagnostic states
  const [dbStatus, setDbStatus] = useState<SupabaseHealth | null>(null);
  const [isCheckingDb, setIsCheckingDb] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [showSqlDialog, setShowSqlDialog] = useState<boolean>(false);

  const verifyDbConnection = async () => {
    setIsCheckingDb(true);
    const health = await checkSupabaseHealth();
    setDbStatus(health);
    setIsCheckingDb(false);
  };

  // Run on mount to auto diagnose Supabase status
  useEffect(() => {
    verifyDbConnection();
  }, []);

  // Load history & leaderboard on boot
  useEffect(() => {
    // 1. Initial Local Storage Load (immediate feedback)
    const cachedHistory = localStorage.getItem('play_history');
    if (cachedHistory) {
      try {
        setHistory(JSON.parse(cachedHistory));
      } catch (e) {
        setHistory([]);
      }
    }

    // 2. Load from Supabase in background
    const loadData = async () => {
      // Load History
      const sbHistory = await getHistoryFromSupabase();
      if (sbHistory && sbHistory.length > 0) {
        const parsed: HistoryRecord[] = sbHistory.map((rec) => ({
          id: rec.id,
          type: rec.type,
          scoreText: rec.score_text,
          detail: rec.detail,
          timestamp: rec.created_at ? new Date(rec.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        }));
        setHistory(parsed);
        localStorage.setItem('play_history', JSON.stringify(parsed));
      }

      // Load Leaderboard
      setIsLoadingLeaderboard(true);
      const sbLeaderboard = await getLeaderboardFromSupabase();
      if (sbLeaderboard && sbLeaderboard.length > 0) {
        setLiveLeaderboard(sbLeaderboard);
      } else {
        // Fallback default mocked leaderboard
        setLiveLeaderboard([
          { id: '1', name: 'Hoàng Nam', points: 1280, tag: 'Sát Thử Đêm Nay', correct_answers: 128, total_played: 15 },
          { id: '2', name: 'Khánh Linh', points: 1150, tag: 'Cao Thủ Định Mệnh', correct_answers: 115, total_played: 12 },
          { id: playerName, name: playerName, points: totalCorrectAnswers * 10, tag: playerTag, correct_answers: totalCorrectAnswers, total_played: totalTriviaPlayed, isMe: true },
          { id: '4', name: 'Phương Thảo', points: 890, tag: 'Trivia Sư Phụ', correct_answers: 89, total_played: 11 },
          { id: '5', name: 'Tuấn Anh', points: 740, tag: 'Chúa Tể Ăn Phạt', correct_answers: 74, total_played: 9 },
        ]);
      }
      setIsLoadingLeaderboard(false);
    };

    loadData();
  }, [playerName, playerTag, totalTriviaPlayed, totalCorrectAnswers]);

  const saveToHistory = (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => {
    const newRecord: HistoryRecord = {
      ...record,
      id: `record_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [newRecord, ...history].slice(0, 50); // Keep last 50 matches
    setHistory(updated);
    localStorage.setItem('play_history', JSON.stringify(updated));
  };

  const clearHistory = async () => {
    setHistory([]);
    localStorage.removeItem('play_history');
    await clearHistoryFromSupabase();
  };

  const handleFinishRoulette = async (winner: string, challenge: string) => {
    setRouletteWinner(winner);
    setRouletteChallenge(challenge);

    const recordId = `record_roulette_${Date.now()}`;
    const scoreText = 'BỊ PHẠT';
    const detail = `${winner} nhận challenge: ${challenge.substring(0, 30)}...`;

    saveToHistory({
      type: 'ROULETTE',
      scoreText,
      detail,
    });

    // Save history data in Supabase
    await saveHistoryToSupabase({
      id: recordId,
      type: 'ROULETTE',
      score_text: scoreText,
      detail,
    });

    setActiveScreen(ActiveScreen.FINGER_RESULT);
  };

  const handleFinishTrivia = async (score: number, answersList: { [key: number]: number }) => {
    setTriviaScore(score);
    setTriviaAnswers(answersList);

    // Save to local accumulators
    const newCorrect = totalCorrectAnswers + score;
    const newPlayed = totalTriviaPlayed + 1;
    const newPoints = newCorrect * 10;

    setTotalCorrectAnswers(newCorrect);
    setTotalTriviaPlayed(newPlayed);
    localStorage.setItem('trivia_correct_answers', String(newCorrect));
    localStorage.setItem('trivia_total_played', String(newPlayed));

    const recordId = `record_trivia_${Date.now()}`;
    const scoreText = `${score}/10 câu đúng`;
    const detail = `Giải câu đố nhanh cùng đồng bọn đạt ${score * 10} điểm!`;

    saveToHistory({
      type: 'TRIVIA',
      scoreText,
      detail,
    });

    // Save history to Supabase 'play_history'
    await saveHistoryToSupabase({
      id: recordId,
      type: 'TRIVIA',
      score_text: scoreText,
      detail,
    });

    // Upsert player's state metrics to Supabase 'leaderboard'
    await upsertLeaderboardScore({
      id: playerName, // Use player's name as primary unique identity key
      name: playerName,
      tag: playerTag,
      points: newPoints,
      correct_answers: newCorrect,
      total_played: newPlayed,
    });

    // Grab updated scores
    const sbLeaderboard = await getLeaderboardFromSupabase();
    if (sbLeaderboard && sbLeaderboard.length > 0) {
      setLiveLeaderboard(sbLeaderboard);
    }

    setActiveScreen(ActiveScreen.TRIVIA_RESULT);
  };

  // Render the core gameplay overlay screens
  if (activeScreen === ActiveScreen.FINGER_ROULETTE) {
    return (
      <FingerRoulette 
        onBackToHome={() => setActiveScreen(ActiveScreen.HOME)}
        onFinishGame={handleFinishRoulette}
      />
    );
  }

  if (activeScreen === ActiveScreen.FINGER_RESULT) {
    return (
      <FingerResult 
        winnerName={rouletteWinner}
        challenge={rouletteChallenge}
        onReplay={() => setActiveScreen(ActiveScreen.FINGER_ROULETTE)}
        onBackToHome={() => setActiveScreen(ActiveScreen.HOME)}
      />
    );
  }

  if (activeScreen === ActiveScreen.TRIVIA_PLAY) {
    return (
      <TriviaGame 
        onBackToHome={() => setActiveScreen(ActiveScreen.HOME)}
        onFinishQuiz={handleFinishTrivia}
      />
    );
  }

  if (activeScreen === ActiveScreen.TRIVIA_RESULT) {
    return (
      <QuizReview 
        score={triviaScore}
        answers={triviaAnswers}
        onReplay={() => setActiveScreen(ActiveScreen.TRIVIA_PLAY)}
        onBackToHome={() => setActiveScreen(ActiveScreen.HOME)}
      />
    );
  }


  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col relative select-none">
      
      {/* Dynamic Tab Switch Core */}
      {activeTab === 'GAMES' && (
        <Home 
          onSelectScreen={(screen) => setActiveScreen(screen)}
          onShowHistory={() => setShowHistoryDrawer(true)}
          dbStatus={dbStatus}
          onOpenSqlSetup={() => setShowSqlDialog(true)}
        />
      )}

      {activeTab === 'SOCIAL' && (
        <div className="min-h-screen pt-20 pb-32 px-margin-mobile max-w-md mx-auto w-full flex flex-col justify-start">
          <header className="fixed top-0 left-0 right-0 w-full z-50 bg-background/85 backdrop-blur-xl border-b border-white/10 flex justify-between items-center px-margin-mobile h-touch-target">
            <h1 className="font-display-lg text-headline-lg-mobile text-primary font-extrabold uppercase tracking-tighter">HỘI NHÓM</h1>
            <span className="material-symbols-outlined text-primary text-2xl animate-spin">groups</span>
          </header>

          <div className="text-center py-6 animate-fade-in">
            <span className="inline-block px-4 py-1 rounded-full bg-secondary/10 border border-secondary/20 mb-4 text-xs font-bold text-secondary uppercase tracking-widest leading-relaxed">
              Ý Tưởng Gắn Kết
            </span>
            <h2 className="text-2xl font-black mb-2 text-primary">Challenge Bàn Nhậu</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">Không khí ngượng ngùng? Thử ngay 3 trò chơi thể chất cực nhanh tại chỗ này!</p>
          </div>

          <div className="space-y-4">
            <div className="bg-surface-card border border-white/5 rounded-xl p-5 hover:bg-surface-bright transition-colors shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">1</span>
                <h3 className="font-bold text-base text-primary">Sự Thật Hay Thử Thách</h3>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">Dùng Ngón Tay Định Mệnh chọn ra người chịu phạt. Người chịu phạt được phép chọn trả lời "Sự Thật" hoặc nhận "Thử Thách" vui nhộn tự nhóm đặt ra!</p>
            </div>

            <div className="bg-surface-card border border-white/5 rounded-xl p-5 hover:bg-surface-bright transition-colors shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-bold">2</span>
                <h3 className="font-bold text-base text-secondary">Đếm Số Chay 1-20</h3>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">Cả nhóm lần lượt đếm từ 1 đến 20 ngẫu nhiên không theo vòng. Nếu có 2 người đếm trùng số cùng lúc, cả 2 sẽ bị chọn phát challenge uống nước phạt ngay lập tức!</p>
            </div>

            <div className="bg-surface-card border border-white/5 rounded-xl p-5 hover:bg-surface-bright transition-colors shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-full bg-tertiary/20 text-tertiary flex items-center justify-center font-bold">3</span>
                <h3 className="font-bold text-base text-tertiary">Truyền Lửa Tri Thức</h3>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">Hãy khởi chạy mục Trivia của GameMix, chuyền tay điện thoại xung quanh bàn. Người nào làm hết giờ đếm ngược 15 Giây mà không chọn đáp án đúng sẽ bị phạt gõ tay.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'LEADERBOARD' && (
        <div className="min-h-screen pt-20 pb-32 px-margin-mobile max-w-md mx-auto w-full flex flex-col justify-start">
          <header className="fixed top-0 left-0 right-0 w-full z-50 bg-background/85 backdrop-blur-xl border-b border-white/10 flex justify-between items-center px-margin-mobile h-touch-target">
            <h1 className="font-display-lg text-headline-lg-mobile text-primary font-extrabold uppercase tracking-tighter">BẢNG VÀNG</h1>
            <span className="material-symbols-outlined text-primary text-2xl">emoji_events</span>
          </header>

          <div className="text-center py-6">
            <span className="inline-block px-4 py-1 bg-tertiary/10 text-tertiary border border-tertiary/20 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
              Best Solvers
            </span>
            <h2 className="text-2xl font-black mb-2 text-primary">Cao Thủ Đồng Bọn</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">Tổng điểm và tỉ lệ trả lời đúng Trivia chính xác nhất trong khu vực bàn xã giao.</p>
          </div>

          {/* Leaders Board Lists */}
          <div className="bg-surface-card border border-white/5 rounded-xl overflow-hidden shadow-2xl">
            {isLoadingLeaderboard ? (
              <div className="text-center py-12 text-on-surface-variant flex flex-col items-center justify-center gap-2">
                <span className="material-symbols-outlined text-4xl animate-spin text-primary">sync</span>
                <span className="text-xs font-bold uppercase tracking-wider">Đang tải dữ liệu Supabase...</span>
              </div>
            ) : liveLeaderboard.length === 0 ? (
              <div className="text-center py-12 text-on-surface-variant text-xs">
                Chưa có ai ghi điểm trên Bảng Vàng Supabase!
              </div>
            ) : (
              liveLeaderboard.map((leader, i) => {
                const isMe = leader.name === playerName;
                const winrateVal = leader.total_played > 0 
                  ? `${Math.round((leader.correct_answers / (leader.total_played * 10)) * 100)}% Correct`
                  : '80% Correct';

                // Assign colors based on ranking
                const colors = ['#ffbe70', '#ffdcc5', '#ffb961', '#ffdcc5', '#f39c12'];
                const avatarColor = colors[i % colors.length];

                return (
                  <div 
                    key={leader.id || leader.name}
                    className={`p-4 border-b border-white/5 flex items-center justify-between transition-colors hover:bg-surface-bright ${
                      isMe ? 'bg-primary/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                        i === 0 ? 'bg-primary text-background' : 'bg-surface-container text-on-surface'
                      }`}>
                        {i + 1}
                      </div>
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-background uppercase"
                        style={{ backgroundColor: avatarColor }}
                      >
                        {(leader.name || 'MD').substring(0, 2)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-on-surface flex items-center gap-1.5 leading-none">
                          {leader.name} {isMe && <span className="bg-primary/20 text-primary text-[8px] px-1.5 py-0.5 rounded uppercase font-black">BẠN</span>}
                        </h4>
                        <span className="text-[10px] text-on-surface-variant/80 font-bold block mt-1">{leader.tag || 'Hội Viên'} • {winrateVal}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-xs font-bold text-primary block">{(leader.points || 0).toLocaleString()} Pts</span>
                      <span className="text-[9px] text-on-surface-variant font-medium block">Hội viên</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === 'PROFILE' && (
        <div className="min-h-screen pt-20 pb-32 px-margin-mobile max-w-md mx-auto w-full flex flex-col justify-start">
          <header className="fixed top-0 left-0 right-0 w-full z-50 bg-background/85 backdrop-blur-xl border-b border-white/10 flex justify-between items-center px-margin-mobile h-touch-target">
            <h1 className="font-display-lg text-headline-lg-mobile text-primary font-extrabold uppercase tracking-tighter">CÁ NHÂN</h1>
            <span className="material-symbols-outlined text-primary text-2xl">account_circle</span>
          </header>

          <div className="bg-surface-card border border-white/5 rounded-xl p-6 mt-6 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-secondary p-1 relative shadow-lg">
              <div className="w-full h-full rounded-full bg-surface-card flex items-center justify-center font-black text-primary text-3xl uppercase">
                {playerName.substring(0, 2)}
              </div>
              <span className="absolute bottom-1 right-1 bg-tertiary text-background w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-surface-card">✓</span>
            </div>

            <input 
              type="text" 
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                localStorage.setItem('social_play_name', e.target.value);
              }}
              placeholder="Đặt tên của bạn..."
              className="mt-4 font-extrabold text-lg text-center bg-transparent border-b-2 border-dashed border-white/20 focus:border-primary text-primary focus:outline-none px-2 max-w-[200px]"
            />

            <div className="mt-2 text-xs text-on-surface-variant font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-secondary">local_fire_department</span>
              {playerTag}
            </div>

            <div className="w-full grid grid-cols-2 gap-4 mt-6 border-t border-white/5 pt-4">
              <div className="bg-background/50 rounded-lg p-3 text-center border border-white/5">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Tổng Đấu</span>
                <span className="text-xl font-black block text-primary mt-1">{history.length} trận</span>
              </div>
              <div className="bg-background/50 rounded-lg p-3 text-center border border-white/5">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Trình Độ</span>
                <span className="text-xl font-black block text-secondary mt-1">Hội Viên</span>
              </div>
            </div>
          </div>

          {/* Supabase Diagnosis Card */}
          <div className="mt-6 bg-surface-card border border-white/5 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-base">database</span>
                <span className="font-extrabold text-xs tracking-wider uppercase text-on-surface">Cấu Hình Database</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-0.5 rounded-full">
                {isCheckingDb ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Đang test...</span>
                  </>
                ) : dbStatus?.connected && dbStatus?.historyTableOk && dbStatus?.leaderboardTableOk ? (
                  <>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-450 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">KẾT NỐI OK</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider">LỖI THIẾU BẢNG</span>
                  </>
                )}
              </div>
            </div>

            {/* Diagnostics detail */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px]">emoji_events</span>
                  Bảng danh vọng `leaderboard`:
                </span>
                {isCheckingDb ? (
                  <span className="text-on-surface-variant/50">Đang kiểm tra...</span>
                ) : dbStatus?.leaderboardTableOk ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">✓ Sẵn sàng</span>
                ) : (
                  <span className="text-red-400 flex items-center gap-1 font-bold">✗ Chưa khởi tạo</span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px]">history</span>
                  Bảng lịch sử `play_history`:
                </span>
                {isCheckingDb ? (
                  <span className="text-on-surface-variant/50">Đang kiểm tra...</span>
                ) : dbStatus?.historyTableOk ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">✓ Sẵn sàng</span>
                ) : (
                  <span className="text-red-400 flex items-center gap-1 font-bold">✗ Chưa khởi tạo</span>
                )}
              </div>

              {dbStatus?.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-[11px] leading-relaxed text-red-300 font-semibold mt-2 space-y-1">
                  <p>💡 {dbStatus.error}</p>
                  <p className="text-on-surface-variant font-medium text-[10px] mt-1">
                    Supabase cần có định dạng bảng chuẩn để lưu dữ liệu. Vui lòng bấm "Lấy SQL tạo bảng" và dán vào SQL Editor trên Supabase để sửa đổi.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons to fix it */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                onClick={() => setShowSqlDialog(true)}
                className="h-10 bg-primary/20 text-primary hover:bg-primary/30 active:scale-95 transition-all text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer border border-primary/20"
              >
                <span className="material-symbols-outlined text-sm">code</span>
                Lấy SQL tạo bảng
              </button>
              <button
                onClick={verifyDbConnection}
                disabled={isCheckingDb}
                className="h-10 bg-white/5 text-on-surface hover:bg-white/10 active:scale-95 disabled:opacity-50 transition-all text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer border border-white/5"
              >
                <span className={`material-symbols-outlined text-sm ${isCheckingDb ? 'animate-spin' : ''}`}>sync</span>
                Thử lại kết nối
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button 
              onClick={() => {
                const tags = ['Sát Thủ Đêm Nay', 'Cao Thủ Định Mệnh', 'Ông Hoàng Trả Lời', 'Chúa Tể Ăn Phạt', 'Trivia Sư Phụ'];
                setPlayerTag(tags[Math.floor(Math.random() * tags.length)]);
              }}
              className="w-full h-12 bg-white/5 text-on-surface-variant font-bold text-xs rounded-xl hover:bg-white/10 active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer border border-white/5"
            >
              <span className="material-symbols-outlined text-sm">casino</span>
              Đổi biệt danh vui
            </button>
            <button 
              onClick={() => {
                clearHistory();
                alert('Đã xóa lịch sử chơi thành công!');
              }}
              className="w-full h-12 bg-error-container/25 text-error font-bold text-xs rounded-xl hover:bg-error-container/40 active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer border border-error/5"
            >
              <span className="material-symbols-outlined text-sm">delete_forever</span>
              Xóa sạch dữ liệu cục bộ
            </button>
          </div>
        </div>
      )}

      {/* History Drawer Sidebar Overlay */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex justify-end animate-fade-in pointer-events-auto">
          <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => setShowHistoryDrawer(false)} />
          <div className="relative z-10 w-full max-w-sm bg-surface-container-low h-full border-l border-white/10 flex flex-col shadow-2xl animate-slide-left">
            <header className="p-margin-mobile border-b border-white/10 flex justify-between items-center bg-surface shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">history</span>
                <h3 className="font-extrabold text-base text-primary">Lịch Sử Vòng Đấu</h3>
              </div>
              <button 
                onClick={() => setShowHistoryDrawer(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant/20 active:scale-95 transition-all text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="flex-grow overflow-y-auto p-margin-mobile space-y-3 hide-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-20 text-on-surface-variant select-none">
                  <span className="material-symbols-outlined text-4xl block opacity-40 mb-3">history_toggle_off</span>
                  <p className="text-sm font-semibold">Chưa có vòng đấu nào diễn ra</p>
                  <p className="text-xs text-on-surface-variant/60 mt-1">Bắt đầu chơi Roulette hoặc Trivia ngay!</p>
                </div>
              ) : (
                history.map((record) => (
                  <div key={record.id} className="bg-surface-card border border-white/5 p-4 rounded-xl shadow-lg relative overflow-hidden">
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        record.type === 'ROULETTE' ? 'bg-secondary/15 text-secondary' : 'bg-primary/15 text-primary'
                      }`}>
                        {record.type === 'ROULETTE' ? 'Định Mệnh' : 'Trivia'}
                      </span>
                      <span className="text-[10px] text-on-surface-variant leading-none font-mono font-bold uppercase">{record.timestamp}</span>
                    </div>
                    
                    <h4 className="font-black text-sm text-on-surface leading-tight mb-1.5 flex items-center justify-between">
                      {record.type === 'ROULETTE' ? 'Ngón Tay Định Mệnh' : 'Đố Vui Trivia'}
                      <span className="text-xs text-primary font-mono font-extrabold">{record.scoreText}</span>
                    </h4>
                    
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {record.detail}
                    </p>
                  </div>
                ))
              )}
            </div>

            {history.length > 0 && (
              <footer className="p-margin-mobile border-t border-white/10 shrink-0 bg-surface">
                <button 
                  onClick={clearHistory}
                  className="w-full py-3 text-xs font-bold bg-error-container/20 text-error rounded-xl border border-error-container hover:bg-error-container/30 transition-colors active:scale-95 cursor-pointer text-center"
                >
                  Xóa tất cả lịch sử
                </button>
              </footer>
            )}
          </div>
        </div>
      )}

      {/* Styled Bottom Navigation Tabs (suppressed on interactive games only) */}
      <nav className="fixed bottom-0 left-0 w-full z-40 bg-surface-container/90 backdrop-blur-2xl border-t border-white/5 shadow-2xl flex justify-around items-center h-20 px-3 pb-safe">
        <button 
          onClick={() => setActiveTab('GAMES')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer w-20 ${
            activeTab === 'GAMES' 
              ? 'bg-primary-container text-on-primary-container scale-105 shadow-[0_0_20px_rgba(243,156,18,0.4)]' 
              : 'text-on-surface-variant hover:text-primary hover:bg-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'GAMES' ? "'FILL' 1" : "" }}>sports_esports</span>
          <span className="font-label-bold text-[10px] tracking-wide mt-1">Games</span>
        </button>

        <button 
          onClick={() => setActiveTab('SOCIAL')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer w-20 ${
            activeTab === 'SOCIAL' 
              ? 'bg-primary-container text-on-primary-container scale-105 shadow-[0_0_20px_rgba(243,156,18,0.4)]' 
              : 'text-on-surface-variant hover:text-primary hover:bg-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'SOCIAL' ? "'FILL' 1" : "" }}>group</span>
          <span className="font-label-bold text-[10px] tracking-wide mt-1">Social</span>
        </button>

        <button 
          onClick={() => setActiveTab('LEADERBOARD')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer w-20 ${
            activeTab === 'LEADERBOARD' 
              ? 'bg-primary-container text-on-primary-container scale-105 shadow-[0_0_20px_rgba(243,156,18,0.4)]' 
              : 'text-on-surface-variant hover:text-primary hover:bg-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'LEADERBOARD' ? "'FILL' 1" : "" }}>emoji_events</span>
          <span className="font-label-bold text-[10px] tracking-wide mt-1">Bảng Vàng</span>
        </button>

        <button 
          onClick={() => setActiveTab('PROFILE')}
          className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer w-20 ${
            activeTab === 'PROFILE' 
              ? 'bg-primary-container text-on-primary-container scale-105 shadow-[0_0_20px_rgba(243,156,18,0.4)]' 
              : 'text-on-surface-variant hover:text-primary hover:bg-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'PROFILE' ? "'FILL' 1" : "" }}>account_circle</span>
          <span className="font-label-bold text-[10px] tracking-wide mt-1">Cá Nhân</span>
        </button>
      </nav>

      {/* SQL Script Viewer Dialog Modal */}
      {showSqlDialog && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container border border-white/10 rounded-2xl max-w-sm w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up">
            <header className="p-4 border-b border-white/5 flex items-center justify-between bg-surface shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">database</span>
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-on-surface">SQL Khởi tạo Supabase</h3>
              </div>
              <button 
                onClick={() => setShowSqlDialog(false)}
                className="p-1 hover:bg-white/5 rounded-full text-on-surface-variant flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>
            
            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              <div className="bg-primary/15 border border-primary/25 rounded-xl p-3 text-xs leading-relaxed text-primary">
                <span className="font-bold block mb-0.5">💡 Hướng dẫn cho Admin:</span>
                Hãy sao chép toàn bộ mã SQL bên dưới, sau đó truy cập vào trang quản trị Supabase &gt; chọn **SQL Editor** &gt; Tạo một **New Query** và bấm **Run**. Sau khi chạy xong, bấm "Thử lại kết nối" để kích hoạt!
              </div>

              <div className="relative rounded-lg overflow-hidden border border-white/5 bg-background">
                <pre className="p-3 text-[10px] font-mono whitespace-pre text-on-surface-variant overflow-x-auto selection:bg-primary selection:text-background max-h-[250px] leading-relaxed select-text">
                  {SUPABASE_SQL_SETUP}
                </pre>
                
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
                    setCopiedSql(true);
                    setTimeout(() => setCopiedSql(false), 2000);
                  }}
                  className="absolute top-2 right-2 bg-primary text-background text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[12px]">content_copy</span>
                  {copiedSql ? 'Đã copy!' : 'Sao chép'}
                </button>
              </div>
            </div>

            <footer className="p-4 bg-surface-container-low border-t border-white/5 flex gap-2 shrink-0">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 2000);
                }}
                className="flex-1 h-12 bg-primary text-background font-black text-xs uppercase tracking-wider rounded-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">content_copy</span>
                {copiedSql ? 'Đã copy tất cả SQL!' : 'Sao chép toàn bộ mã'}
              </button>
              <button
                onClick={() => setShowSqlDialog(false)}
                className="h-12 px-6 bg-white/5 text-on-surface-variant font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 hover:text-on-surface transition-all flex items-center justify-center cursor-pointer border border-white/5"
              >
                Đóng
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Static Vignette backdrop */}
      <div className="fixed inset-0 pointer-events-none vignette -z-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-surface-container-low via-surface-container-lowest to-surface-container-lowest" />
    </div>
  );
}

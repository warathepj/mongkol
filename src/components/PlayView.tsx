import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wind,
  BookOpen,
} from 'lucide-react';
import {
  BoosterId,
  LevelConfig,
  PieceType,
  PlayerProgress,
} from '../types/game';
import {
  CULTURAL_STORIES,
  getFrameById,
  getPieceById,
  getThemeById,
  getZoneById,
  LEVELS,
} from '../data/gameData';
import { Match3Board, BoardProgressUpdate } from './Match3Board';
import { ThaiPieceIcon } from './ThaiPieceIcon';

interface PlayViewProps {
  level: LevelConfig;
  progress: PlayerProgress;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onConsumeBooster: (id: BoosterId) => void;
  onLevelComplete: (levelId: number, stars: number, score: number) => void;
  onSelectLevel: (levelId: number) => void;
  onNavigate: (tab: 'map' | 'collection' | 'docs') => void;
}

export const PlayView: React.FC<PlayViewProps> = ({
  level,
  progress,
  onToggleSound,
  onToggleMusic,
  onConsumeBooster,
  onLevelComplete,
  onSelectLevel,
  onNavigate,
}) => {
  const zone = getZoneById(level.zoneId);
  const theme = getThemeById(progress.activeThemeId);
  const frame = getFrameById(progress.activeFrameId);

  const [restartKey, setRestartKey] = useState(0);
  const [shuffleSignal, setShuffleSignal] = useState(0);
  const [activeBooster, setActiveBooster] = useState<BoosterId | null>(null);
  const [boardState, setBoardState] = useState<BoardProgressUpdate>({
    score: 0,
    movesLeft: level.moves,
    collected: {},
    mistCleared: 0,
    locksCleared: 0,
    combo: 0,
    bannerText: level.tip,
    matchesCount: 0,
  });
  const [endModal, setEndModal] = useState<{
    status: 'won' | 'lost';
    score: number;
    stars: number;
  } | null>(null);

  const isGoalCompleteCheck = useCallback(
    (s: {
      score: number;
      collected: Partial<Record<PieceType, number>>;
      mistCleared: number;
      locksCleared: number;
    }) => {
      return level.goals.every((g) => {
        if (g.type === 'score') return s.score >= g.target;
        if (g.type === 'mist') return s.mistCleared >= g.target;
        if (g.type === 'casket_unlock') return s.locksCleared >= g.target;
        if (g.type === 'collect' && g.piece) return (s.collected[g.piece] || 0) >= g.target;
        return true;
      });
    },
    [level.goals]
  );

  const handleProgressUpdate = useCallback((u: BoardProgressUpdate) => {
    setBoardState((prev) => ({
      ...u,
      bannerText: u.bannerText ?? prev.bannerText,
    }));
  }, []);

  const handleGameEnd = useCallback(
    (status: 'won' | 'lost', score: number, stars: number) => {
      if (status === 'won') {
        onLevelComplete(level.id, stars, score);
      }
      setEndModal({ status, score, stars });
    },
    [level.id, onLevelComplete]
  );

  const handleRestart = () => {
    setEndModal(null);
    setActiveBooster(null);
    setRestartKey((k) => k + 1);
  };

  const handleBoosterClick = (id: BoosterId) => {
    if (progress.boosters[id] <= 0 || endModal) return;
    if (id === 'kanok_fan') {
      onConsumeBooster('kanok_fan');
      setShuffleSignal((s) => s + 1);
      setActiveBooster(null);
      return;
    }
    setActiveBooster((curr) => (curr === id ? null : id));
  };

  const unlockedStory = useMemo(
    () => CULTURAL_STORIES.find((s) => s.id === level.unlockStoryId),
    [level.unlockStoryId]
  );

  const hasNextLevel = level.id < LEVELS.length;

  const getGoalCurrent = (goal: LevelConfig['goals'][number]) => {
    if (goal.type === 'score') return boardState.score;
    if (goal.type === 'mist') return boardState.mistCleared;
    if (goal.type === 'casket_unlock') return boardState.locksCleared;
    if (goal.type === 'collect' && goal.piece) return boardState.collected[goal.piece] || 0;
    return 0;
  };

  const starPercent = Math.min(100, (boardState.score / level.starThresholds[2]) * 100);

  return (
    <div className="relative min-h-[calc(100vh-72px)] overflow-hidden">
      {/* Zone Painted Backdrop with Measured Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={zone.backdropImage}
          alt={`ฉากหลังพื้นที่${zone.name}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F4EC]/85 via-[#F7F4EC]/75 to-[#F7F4EC]/95" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Compact workspace bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#16233B]/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#16233B] bg-white/85 hover:bg-white rounded-lg border border-[#16233B]/12 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              แผนที่ด่าน
            </button>
            <div>
              <div className="text-xs text-[#58616E]">
                {zone.name} · ด่านที่ {level.id} · {level.difficultyLabel}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#16233B] leading-tight">
                {level.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#16233B] bg-white/85 hover:bg-white rounded-lg border border-[#16233B]/12 transition-colors whitespace-nowrap shrink-0"
            >
              {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {progress.soundEnabled ? 'เปิดเสียง' : 'ปิดเสียง'}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={progress.musicEnabled ? 'ปิดดนตรีไทยผ่อนคลาย' : 'เปิดดนตรีไทยผ่อนคลาย'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                progress.musicEnabled
                  ? 'bg-[#145340] text-white border-[#145340]'
                  : 'bg-white/85 text-[#16233B] border-[#16233B]/12 hover:bg-white'
              }`}
            >
              <Music className="w-4 h-4" />
              {progress.musicEnabled ? 'ดนตรีไทยเปิดอยู่' : 'เปิดดนตรี'}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#16233B] bg-white/85 hover:bg-white rounded-lg border border-[#16233B]/12 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              เริ่มใหม่
            </button>
          </div>
        </div>

        {/* Main Play Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Moves, Score, Goals */}
          <aside className="lg:col-span-4 order-2 lg:order-1 space-y-5">
            <div className="bg-white/95 rounded-2xl p-5 border border-[#16233B]/10 shadow-sm">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#16233B]/10">
                <div>
                  <div className="text-xs text-[#58616E]">ตาเดินคงเหลือ</div>
                  <div
                    className={`font-mono tabular-nums text-4xl font-semibold mt-0.5 ${
                      boardState.movesLeft <= 3 ? 'text-[#A63228]' : 'text-[#16233B]'
                    }`}
                  >
                    {boardState.movesLeft}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#58616E]">คะแนนสะสม</div>
                  <div className="font-mono tabular-nums text-3xl font-semibold text-[#B8871B] mt-1">
                    {boardState.score.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Star threshold progress bar */}
              <div className="pt-4">
                <div className="flex items-center justify-between text-xs text-[#58616E] mb-2">
                  <span>ระดับดาว</span>
                  <span className="font-mono tabular-nums">
                    {boardState.score.toLocaleString()} / {level.starThresholds[2].toLocaleString()}
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B8871B] to-[#E5B73B] transition-all duration-300"
                    style={{ width: `${starPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-[#58616E]">
                  {level.starThresholds.map((th, idx) => {
                    const earned = boardState.score >= th;
                    return (
                      <span
                        key={th}
                        className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                          earned ? 'text-[#B8871B] font-semibold' : ''
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            earned ? 'fill-[#D9A938] text-[#B8871B]' : 'text-[#B9B3A6]'
                          }`}
                        />
                        {idx + 1} · {th}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Goals */}
            <div className="bg-white/95 rounded-2xl p-5 border border-[#16233B]/10 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-semibold text-[#16233B]">
                  เป้าหมายประจำด่าน
                </h2>
                <span className="text-xs text-[#58616E]">{level.goals.length} รายการ</span>
              </div>

              <div className="space-y-3">
                {level.goals.map((goal, idx) => {
                  const curr = getGoalCurrent(goal);
                  const done = curr >= goal.target;
                  const ratio = Math.min(100, (curr / goal.target) * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          {goal.type === 'collect' && goal.piece ? (
                            <span className="w-7 h-7 shrink-0 inline-block">
                              <ThaiPieceIcon type={goal.piece} />
                            </span>
                          ) : goal.type === 'mist' ? (
                            <span className="w-7 h-7 shrink-0 rounded-md bg-[#CBDCE4] border border-[#9FB3C2] inline-block" />
                          ) : goal.type === 'casket_unlock' ? (
                            <span className="w-7 h-7 shrink-0 rounded-md border-2 border-[#D9A938] bg-[#16233B]/10 flex items-center justify-center">
                              <span className="w-2.5 h-2.5 rotate-45 bg-[#D9A938]" />
                            </span>
                          ) : (
                            <span className="w-7 h-7 shrink-0 rounded-md bg-[#EFEAE0] flex items-center justify-center text-[#B8871B]">
                              <Star className="w-4 h-4 fill-[#D9A938]" />
                            </span>
                          )}
                          <span className={`truncate ${done ? 'text-[#145340] font-semibold' : 'text-[#1C2430]'}`}>
                            {goal.label}
                          </span>
                        </div>
                        <span
                          className={`font-mono tabular-nums text-xs shrink-0 ${
                            done ? 'text-[#145340] font-semibold' : 'text-[#58616E]'
                          }`}
                        >
                          {Math.min(curr, goal.target)} / {goal.target} {done ? 'สำเร็จ' : ''}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            done ? 'bg-[#145340]' : 'bg-[#B8871B]'
                          }`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Boosters (earned free only) */}
            <div className="bg-white/95 rounded-2xl p-5 border border-[#16233B]/10 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display text-base font-semibold text-[#16233B]">
                  บูสเตอร์สะสม
                </h2>
                <span className="text-xs text-[#58616E]">รับฟรีจากการเล่น</span>
              </div>
              <p className="text-xs text-[#58616E] mb-3">
                แตะเลือกบูสเตอร์ก่อนแตะช่องบนกระดาน (ไม่เสียจำนวนตาเดิน)
              </p>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={progress.boosters.bell_chime <= 0}
                  onClick={() => handleBoosterClick('bell_chime')}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition-colors ${
                    activeBooster === 'bell_chime'
                      ? 'bg-[#16233B] text-white border-[#16233B]'
                      : progress.boosters.bell_chime > 0
                      ? 'bg-[#F7F4EC] hover:bg-[#EFEAE0] text-[#16233B] border-[#16233B]/15'
                      : 'bg-[#F7F4EC]/50 text-[#9EA4AD] border-[#16233B]/8 cursor-not-allowed'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  <span className="text-xs font-medium leading-tight">ระฆังก้องฟ้า</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    คงเหลือ {progress.boosters.bell_chime}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={progress.boosters.kanok_fan <= 0}
                  onClick={() => handleBoosterClick('kanok_fan')}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition-colors ${
                    progress.boosters.kanok_fan > 0
                      ? 'bg-[#F7F4EC] hover:bg-[#EFEAE0] text-[#16233B] border-[#16233B]/15'
                      : 'bg-[#F7F4EC]/50 text-[#9EA4AD] border-[#16233B]/8 cursor-not-allowed'
                  }`}
                >
                  <Wind className="w-5 h-5" />
                  <span className="text-xs font-medium leading-tight">พัดกนก</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    คงเหลือ {progress.boosters.kanok_fan}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={progress.boosters.dawn_beam <= 0}
                  onClick={() => handleBoosterClick('dawn_beam')}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition-colors ${
                    activeBooster === 'dawn_beam'
                      ? 'bg-[#16233B] text-white border-[#16233B]'
                      : progress.boosters.dawn_beam > 0
                      ? 'bg-[#F7F4EC] hover:bg-[#EFEAE0] text-[#16233B] border-[#16233B]/15'
                      : 'bg-[#F7F4EC]/50 text-[#9EA4AD] border-[#16233B]/8 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-5 h-5" />
                  <span className="text-xs font-medium leading-tight">แสงอรุณ</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    คงเหลือ {progress.boosters.dawn_beam}
                  </span>
                </button>
              </div>
              {activeBooster && (
                <div className="mt-3 text-xs text-[#145340] bg-[#145340]/8 px-3 py-2 rounded-lg flex items-center justify-between gap-2">
                  <span>
                    {activeBooster === 'bell_chime'
                      ? 'แตะ 1 ช่องบนกระดานเพื่อเคลียร์หรือปลดล็อก'
                      : 'แตะชิ้นส่วนทั่วไป 1 ชิ้นเพื่อเปลี่ยนเป็นแสงธรรม'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveBooster(null)}
                    className="underline font-medium shrink-0"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Right/Center Panel: Live 8x8 Board */}
          <div className="lg:col-span-8 order-1 lg:order-2 flex flex-col items-center gap-4">
            {/* Gentle in-game polite feedback banner */}
            <div className="w-full max-w-[540px] flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/90 border border-[#16233B]/10 text-sm text-[#1C2430]">
              <span className="truncate">{boardState.bannerText || level.tip}</span>
              <span className="text-xs text-[#58616E] whitespace-nowrap shrink-0">
                ธีม: {theme.name}
              </span>
            </div>

            <Match3Board
              level={level}
              theme={theme}
              activeBooster={activeBooster}
              onBoosterConsumed={(id) => {
                onConsumeBooster(id);
                setActiveBooster(null);
              }}
              onProgressUpdate={handleProgressUpdate}
              onGameEnd={handleGameEnd}
              restartKey={restartKey}
              shuffleSignal={shuffleSignal}
              isGoalCompleteCheck={isGoalCompleteCheck}
            />

            {/* Quick legend */}
            <div className="w-full max-w-[540px] flex flex-wrap items-center justify-between gap-2 text-xs text-[#58616E] pt-1">
              <span>จับคู่ 4 ชิ้น = แสงธรรม · รูป L/T = แสงออร่ามงคล · 5 ชิ้นตรง = วงล้อบุญ</span>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="text-[#16233B] underline hover:text-[#B8871B] whitespace-nowrap"
              >
                ดูรายละเอียดไอเทม
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* End-of-Level Polite Modal */}
      {endModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16233B]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#F7F4EC] rounded-2xl p-6 sm:p-7 border-2 border-[#B8871B] shadow-2xl text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 p-2.5">
              <div className={`w-full h-full rounded-full flex items-center justify-center ${frame.borderClass}`}>
                <ThaiPieceIcon type={endModal.status === 'won' ? 'lotus_gold' : 'lotus_white'} />
              </div>
            </div>

            <div className="text-xs text-[#58616E] mb-1">
              ด่านที่ {level.id} · {level.title}
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#16233B]">
              {endModal.status === 'won'
                ? 'ผ่านด่านเรียบร้อย · ใจสงบ มือแม่น'
                : 'อีกนิดเดียวเท่านั้น'}
            </h2>
            <p className="text-sm text-[#58616E] mt-2 leading-relaxed">
              {endModal.status === 'won'
                ? endModal.stars === 3
                  ? 'ยอดเยี่ยมมาก คุณเก็บดาวครบทั้ง 3 ดวงในด่านนี้แล้ว'
                  : 'ขอบคุณที่ร่วมเล่นอย่างผ่อนคลาย คุณสามารถเล่นซ้ำเพื่อเก็บดาวครบ 3 ดวงได้เสมอ'
                : 'ลองพักสายตาแล้วเริ่มด่านนี้อีกครั้งได้เสมอนะคะ ไม่มีการหักหัวใจหรือบังคับซื้อของ'}
            </p>

            {/* Stars */}
            <div className="flex items-center justify-center gap-3 my-5">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`w-9 h-9 transition-transform ${
                    endModal.status === 'won' && idx <= endModal.stars
                      ? 'fill-[#D9A938] text-[#B8871B] scale-110'
                      : 'text-[#CFC8B9]'
                  }`}
                />
              ))}
            </div>

            <div className="font-mono tabular-nums text-lg font-semibold text-[#16233B] pb-4 border-b border-[#16233B]/10">
              คะแนนรวม {endModal.score.toLocaleString()}
            </div>

            {endModal.status === 'won' && (unlockedStory || level.unlockPatternId) && (
              <div className="mt-4 p-3.5 rounded-xl bg-white border border-[#16233B]/10 text-left space-y-1.5">
                {unlockedStory && (
                  <div className="flex items-start gap-2 text-xs text-[#145340]">
                    <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      ปลดล็อกเรื่องราวใหม่: <strong>{unlockedStory.title}</strong>
                    </span>
                  </div>
                )}
                {level.unlockPatternId && (
                  <div className="text-xs text-[#B8871B]">
                    ได้รับธีมกระดานลายมงคลใหม่ — เปลี่ยนใช้งานได้ที่หน้า “คลังลายมงคล”
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 px-4 py-3 text-sm font-medium text-[#16233B] bg-white hover:bg-[#EFEAE0] border border-[#16233B]/15 rounded-xl transition-colors"
              >
                เล่นอีกครั้ง
              </button>
              {endModal.status === 'won' && hasNextLevel ? (
                <button
                  type="button"
                  onClick={() => {
                    setEndModal(null);
                    onSelectLevel(level.id + 1);
                  }}
                  className="flex-1 px-4 py-3 text-sm font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-xl transition-colors"
                >
                  ไปด่านที่ {level.id + 1}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEndModal(null);
                    onNavigate(endModal.status === 'won' ? 'collection' : 'map');
                  }}
                  className="flex-1 px-4 py-3 text-sm font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-xl transition-colors"
                >
                  {endModal.status === 'won' ? 'เปิดคลังลายมงคล' : 'กลับแผนที่ด่าน'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

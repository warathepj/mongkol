import React, { useEffect, useState } from 'react';
import { BookOpen, Music, Play, Sparkles, Star } from 'lucide-react';
import { BoosterId, PlayerProgress } from './types/game';
import {
  BOARD_THEMES,
  CULTURAL_STORIES,
  LEVELS,
  ZONES,
  getLevelById,
} from './data/gameData';
import { GAME_ASSETS } from './data/assets';
import { loadProgress, saveProgress } from './lib/storage';
import { thaiAudio } from './lib/audio';
import { PlayView } from './components/PlayView';
import { MapView } from './components/MapView';
import { CollectionView } from './components/CollectionView';
import { DocsView } from './components/DocsView';
import { ThaiPieceIcon } from './components/ThaiPieceIcon';

type AppView = 'home' | 'play' | 'map' | 'collection' | 'docs';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('home');
  const [currentLevelId, setCurrentLevelId] = useState<number>(() =>
    Math.min(progress.unlockedLevel, LEVELS.length)
  );

  // Sync audio preferences and persist progress
  useEffect(() => {
    saveProgress(progress);
    thaiAudio.setSfxEnabled(progress.soundEnabled);
    thaiAudio.setMusicEnabled(progress.musicEnabled);
  }, [progress]);

  const handleToggleSound = () => {
    setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
  };

  const handleToggleMusic = () => {
    setProgress((p) => ({ ...p, musicEnabled: !p.musicEnabled }));
  };

  const handleSelectLevel = (levelId: number) => {
    setCurrentLevelId(levelId);
    setView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConsumeBooster = (id: BoosterId) => {
    setProgress((p) => ({
      ...p,
      boosters: {
        ...p.boosters,
        [id]: Math.max(0, p.boosters[id] - 1),
      },
    }));
  };

  const handleLevelComplete = (levelId: number, stars: number, score: number) => {
    const level = getLevelById(levelId);
    setProgress((p) => {
      const prevStars = p.starsByLevel[levelId] || 0;
      const prevBest = p.bestScoreByLevel[levelId] || 0;
      const isFirstClear = prevStars === 0;
      const nextBoosters = { ...p.boosters };

      if (isFirstClear && level.rewardBoosters) {
        (Object.keys(level.rewardBoosters) as BoosterId[]).forEach((bid) => {
          nextBoosters[bid] = (nextBoosters[bid] || 0) + (level.rewardBoosters?.[bid] || 0);
        });
      }

      const unlockedNext = Math.min(LEVELS.length, Math.max(p.unlockedLevel, levelId + 1));

      return {
        ...p,
        unlockedLevel: unlockedNext,
        starsByLevel: {
          ...p.starsByLevel,
          [levelId]: Math.max(prevStars, stars),
        },
        bestScoreByLevel: {
          ...p.bestScoreByLevel,
          [levelId]: Math.max(prevBest, score),
        },
        boosters: nextBoosters,
        totalMatches: p.totalMatches + 1,
      };
    });
  };

  const handleSelectTheme = (themeId: string) => {
    setProgress((p) => ({ ...p, activeThemeId: themeId }));
  };

  const handleSelectFrame = (frameId: string) => {
    setProgress((p) => ({ ...p, activeFrameId: frameId }));
  };

  const activeLevel = getLevelById(currentLevelId);
  const totalStars = Object.values(progress.starsByLevel).reduce((s, n) => s + n, 0);
  const highestCleared = Object.entries(progress.starsByLevel).reduce(
    (max, [lvl, stars]) => (stars > 0 ? Math.max(max, Number(lvl)) : max),
    0
  );
  const unlockedThemesCount = BOARD_THEMES.filter(
    (t) => t.unlockLevelId === 0 || highestCleared >= t.unlockLevelId
  ).length;
  const unlockedStoriesCount = CULTURAL_STORIES.filter(
    (s) => s.unlockLevelId === 0 || highestCleared >= s.unlockLevelId
  ).length;

  const navLinks: Array<{ id: Exclude<AppView, 'home'>; label: string }> = [
    { id: 'play', label: 'เล่นเกม' },
    { id: 'map', label: 'แผนที่ด่าน' },
    { id: 'collection', label: 'คลังลายมงคล' },
    { id: 'docs', label: 'เอกสารออกแบบ' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#1C2430]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-[68px] bg-[#F7F4EC]/95 backdrop-blur-xs border-b border-[#16233B]/10">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#16233B] hover:text-[#145340] transition-colors whitespace-nowrap shrink-0"
          >
            มงคลเรียงใจ
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#58616E]">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setView(link.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  view === link.id
                    ? 'border-[#B8871B] text-[#16233B]'
                    : 'border-transparent hover:text-[#16233B]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleSelectLevel(Math.min(progress.unlockedLevel, LEVELS.length))}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              เล่นด่านที่ {Math.min(progress.unlockedLevel, LEVELS.length)}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Secondary Navigation Strip (clean, compact, <= 15% sticky total) */}
      <nav className="md:hidden bg-white border-b border-[#16233B]/10 px-3 py-2 flex items-center justify-around gap-1 text-xs font-medium text-[#58616E]">
        {navLinks.map((link) => (
          <button
            key={link.id}
            type="button"
            onClick={() => {
              setView(link.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 transition-colors ${
              view === link.id
                ? 'bg-[#EFEAE0] text-[#16233B] font-semibold'
                : 'hover:text-[#16233B]'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* Active Route View */}
      <main className="flex-1">
        {view === 'home' && (
          <div>
            {/* Calm, Balanced 2-Column Hero */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <div className="text-xs sm:text-sm text-[#B8871B] font-medium mb-3">
                    เกม Match-3 สไตล์ไทยร่วมสมัย · กระดาน 8×8
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#16233B] leading-[1.18] [text-wrap:balance]">
                    มงคลเรียงใจ
                  </h1>
                  <p className="text-base sm:text-lg text-[#58616E] mt-5 leading-relaxed max-w-xl">
                    ค่อย ๆ สลับเรียงดอกบัว ใบโพธิ์ ลายกนก และสัญลักษณ์งานช่างศิลป์ไทยบนกระดาน 8×8
                    พักผ่อนไปกับเสียงดนตรีไทยประยุกต์นุ่มนวล ปลดล็อกเรื่องราววัฒนธรรม และสะสมธีมลายมงคลได้จากการเล่นจริง
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-8">
                    <button
                      type="button"
                      onClick={() => handleSelectLevel(Math.min(progress.unlockedLevel, LEVELS.length))}
                      className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      เริ่มเล่นด่านที่ {Math.min(progress.unlockedLevel, LEVELS.length)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('docs')}
                      className="inline-flex items-center gap-2 px-5 py-3.5 text-sm sm:text-base font-medium text-[#16233B] bg-white hover:bg-[#EFEAE0] border border-[#16233B]/15 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      เปิดเอกสารออกแบบ 5 ส่วน
                    </button>
                  </div>

                  {/* Quiet music toggle right in the workspace hero */}
                  <div className="mt-6 flex items-center gap-4 text-xs text-[#58616E]">
                    <button
                      type="button"
                      onClick={handleToggleMusic}
                      className="inline-flex items-center gap-1.5 hover:text-[#16233B] transition-colors"
                    >
                      <Music className={`w-4 h-4 ${progress.musicEnabled ? 'text-[#145340]' : ''}`} />
                      {progress.musicEnabled ? 'กำลังเปิดดนตรีไทยผ่อนคลาย' : 'เปิดดนตรีไทยผ่อนคลาย'}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>เล่นฟรีไม่มีระบบเติมเงินบังคับ</span>
                  </div>
                </div>

                {/* Key Art Column */}
                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#16233B]/12 shadow-md bg-[#145340]">
                    <img
                      src={GAME_ASSETS.heroShowcase}
                      alt="งานศิลปะไทยร่วมสมัยประกอบไปด้วยดอกบัวขาวชมพู ลายกนกทอง เหรียญลวดลายเรขาคณิต และระฆัง"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover lg:h-full"
                    />
                  </div>
                </div>
              </div>

              {/* 4-Column Quiet Progress Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-[#16233B]/10">
                <div>
                  <div className="text-xs text-[#58616E]">ด่านถัดไป</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-[#16233B] mt-1">
                    {Math.min(progress.unlockedLevel, LEVELS.length)} / {LEVELS.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#58616E]">ดาวสะสม</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-[#B8871B] mt-1 inline-flex items-center gap-1.5">
                    <Star className="w-5 h-5 fill-[#D9A938] text-[#B8871B]" />
                    {totalStars} / {LEVELS.length * 3}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#58616E]">ธีมกระดานที่ปลดล็อก</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-[#145340] mt-1">
                    {unlockedThemesCount} / {BOARD_THEMES.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#58616E]">เรื่องราวศิลปะไทย</div>
                  <div className="font-mono tabular-nums text-2xl font-semibold text-[#16233B] mt-1">
                    {unlockedStoriesCount} / {CULTURAL_STORIES.length}
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Symbolic Piece Showcase */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#16233B]/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                <div>
                  <div className="text-xs text-[#B8871B] font-medium mb-1">
                    สัญลักษณ์ไทยร่วมสมัยบนกระดาน 8×8
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16233B]">
                    อ่านง่าย อ่อนช้อย และเคารพวัฒนธรรม
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setView('docs')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#16233B] hover:text-[#B8871B] underline underline-offset-4 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  ดูความสามารถไอเทมทั้งหมด
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
                {[
                  { id: 'lotus_pink', label: 'บัวชมพู' },
                  { id: 'lotus_white', label: 'บัวขาว' },
                  { id: 'lotus_gold', label: 'บัวทอง' },
                  { id: 'bodhi', label: 'ใบโพธิ์' },
                  { id: 'frame', label: 'กรอบลายไทย' },
                  { id: 'kanok', label: 'ลายกนก' },
                  { id: 'coin', label: 'เหรียญมงคล' },
                  { id: 'casket', label: 'ตลับทอง' },
                  { id: 'bell', label: 'ระฆังวัด' },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl p-3 border border-[#16233B]/10 flex flex-col items-center gap-2 text-center"
                  >
                    <div className="w-11 h-11">
                      <ThaiPieceIcon type={item.id as Parameters<typeof ThaiPieceIcon>[0]['type']} />
                    </div>
                    <span className="text-xs text-[#1C2430] whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 4 Cultural Zones Preview */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#16233B]/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                <div>
                  <div className="text-xs text-[#B8871B] font-medium mb-1">
                    4 พื้นที่การเดินทางในบทที่ 1
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16233B]">
                    เลือกด่านแรกที่อยากเริ่มต้น
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setView('map')}
                  className="text-sm font-medium text-[#16233B] hover:text-[#B8871B] underline underline-offset-4 whitespace-nowrap"
                >
                  เปิดแผนที่ทั้งหมด 10 ด่าน
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectLevel(zone.levelIds[0])}
                    className="group relative rounded-2xl overflow-hidden border border-[#16233B]/12 text-left aspect-[4/3] flex items-end shadow-xs"
                  >
                    <img
                      src={zone.backdropImage}
                      alt={zone.name}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16233B]/88 via-[#16233B]/35 to-transparent" />
                    <div className="relative z-10 p-4">
                      <div className="text-xs text-[#F5DC8E]">{zone.englishSub}</div>
                      <div className="font-display text-xl font-semibold text-white mt-0.5">
                        {zone.name}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'play' && (
          <PlayView
            level={activeLevel}
            progress={progress}
            onToggleSound={handleToggleSound}
            onToggleMusic={handleToggleMusic}
            onConsumeBooster={handleConsumeBooster}
            onLevelComplete={handleLevelComplete}
            onSelectLevel={handleSelectLevel}
            onNavigate={(tab) => {
              setView(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'map' && (
          <MapView progress={progress} onSelectLevel={handleSelectLevel} />
        )}

        {view === 'collection' && (
          <CollectionView
            progress={progress}
            onSelectTheme={handleSelectTheme}
            onSelectFrame={handleSelectFrame}
            onPlayLevel={handleSelectLevel}
          />
        )}

        {view === 'docs' && <DocsView onSelectLevel={handleSelectLevel} />}
      </main>

      {/* Quiet Respectful Footer */}
      <footer className="border-t border-[#16233B]/10 bg-[#F7F4EC] py-7 px-4 sm:px-6 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#58616E]">
          <div>
            มงคลเรียงใจ · เกม Match-3 ศิลปะไทยร่วมสมัย เพื่อความผ่อนคลายและการเรียนรู้วัฒนธรรม
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setView('map')} className="hover:text-[#16233B]">
              แผนที่ด่าน
            </button>
            <button type="button" onClick={() => setView('collection')} className="hover:text-[#16233B]">
              คลังลายมงคล
            </button>
            <button type="button" onClick={() => setView('docs')} className="hover:text-[#16233B]">
              เอกสารออกแบบ
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

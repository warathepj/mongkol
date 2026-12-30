import React, { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { CulturalStory, PlayerProgress } from '../types/game';
import { BOARD_THEMES, CULTURAL_STORIES, PROFILE_FRAMES } from '../data/gameData';
import { ThaiPieceIcon } from './ThaiPieceIcon';

interface CollectionViewProps {
  progress: PlayerProgress;
  onSelectTheme: (themeId: string) => void;
  onSelectFrame: (frameId: string) => void;
  onPlayLevel: (levelId: number) => void;
}

export const CollectionView: React.FC<CollectionViewProps> = ({
  progress,
  onSelectTheme,
  onSelectFrame,
  onPlayLevel,
}) => {
  const [sectionTab, setSectionTab] = useState<'themes' | 'stories'>('themes');
  const [activeStory, setActiveStory] = useState<CulturalStory | null>(null);

  const highestCleared = Object.entries(progress.starsByLevel).reduce(
    (max, [lvl, stars]) => (stars > 0 ? Math.max(max, Number(lvl)) : max),
    0
  );

  const isUnlocked = (unlockLevelId: number) =>
    unlockLevelId === 0 || highestCleared >= unlockLevelId;

  const unlockedThemesCount = BOARD_THEMES.filter((t) => isUnlocked(t.unlockLevelId)).length;
  const unlockedStoriesCount = CULTURAL_STORIES.filter((s) => isUnlocked(s.unlockLevelId)).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#16233B]/10">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[#B8871B] mb-2">
            คลังลายมงคล · ธีมกระดาน · เรื่องราวศิลปะไทย
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16233B]">
            คลังลายมงคลและเรื่องราววัฒนธรรม
          </h1>
          <p className="text-sm sm:text-base text-[#58616E] mt-3 leading-relaxed">
            สะสมลวดลายจากการผ่านด่านเพื่อเปลี่ยนธีมกระดาน 8×8 และกรอบโปรไฟล์ได้จริง
            พร้อมอ่านบทความสั้นเชิงความรู้เกี่ยวกับศิลปะและดนตรีไทยในมุมมองที่เป็นกลาง
          </p>
        </div>

        {/* Interactive segmented filter */}
        <div className="flex items-center gap-1 p-1 bg-[#EFEAE0] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setSectionTab('themes')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              sectionTab === 'themes'
                ? 'bg-white text-[#16233B] shadow-xs'
                : 'text-[#58616E] hover:text-[#16233B]'
            }`}
          >
            ธีมและกรอบ ({unlockedThemesCount}/{BOARD_THEMES.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('stories')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              sectionTab === 'stories'
                ? 'bg-white text-[#16233B] shadow-xs'
                : 'text-[#58616E] hover:text-[#16233B]'
            }`}
          >
            เรื่องราวศิลปะ ({unlockedStoriesCount}/{CULTURAL_STORIES.length})
          </button>
        </div>
      </div>

      {sectionTab === 'themes' ? (
        <div className="space-y-12 mt-10">
          {/* Board Themes */}
          <section>
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              ธีมกระดาน 8×8
            </h2>
            <p className="text-sm text-[#58616E] mb-6">
              เลือกธีมที่ปลดล็อกแล้วเพื่อนำไปใช้งานทันทีบนกระดานเล่นจริง
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {BOARD_THEMES.map((theme) => {
                const unlocked = isUnlocked(theme.unlockLevelId);
                const active = progress.activeThemeId === theme.id;

                return (
                  <article
                    key={theme.id}
                    className={`bg-white rounded-2xl p-5 border flex flex-col justify-between ${
                      active ? 'border-[#B8871B] shadow-sm' : 'border-[#16233B]/10'
                    }`}
                  >
                    <div>
                      {/* Mini live board swatch */}
                      <div
                        className="rounded-xl p-2 mb-4 border-2 grid grid-cols-4 grid-rows-2 gap-1 aspect-[2/1]"
                        style={{
                          backgroundColor: theme.boardBg,
                          borderColor: theme.boardBorder,
                        }}
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                          const row = Math.floor(i / 4);
                          const col = i % 4;
                          const isEven = (row + col) % 2 === 0;
                          const icons = [
                            'lotus_pink',
                            'bodhi',
                            'coin',
                            'kanok',
                            'frame',
                            'lotus_white',
                            'bell',
                            'lotus_gold',
                          ] as const;
                          return (
                            <div
                              key={i}
                              className="rounded-md flex items-center justify-center p-1"
                              style={{
                                backgroundColor: isEven ? theme.cellLight : theme.cellDark,
                              }}
                            >
                              <ThaiPieceIcon type={icons[i]} />
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-xs text-[#58616E]">
                        {theme.patternName} ·{' '}
                        {unlocked
                          ? 'ปลดล็อกแล้ว'
                          : `ผ่านด่านที่ ${theme.unlockLevelId} เพื่อปลดล็อก`}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#16233B] mt-1">
                        {theme.name}
                      </h3>
                      <p className="text-sm text-[#58616E] mt-1.5 leading-relaxed">
                        {theme.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#16233B]/8 flex items-center justify-between">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectTheme(theme.id)}
                          disabled={active}
                          className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                            active
                              ? 'bg-[#145340]/10 text-[#145340] cursor-default'
                              : 'bg-[#16233B] text-white hover:bg-[#253A5E]'
                          }`}
                        >
                          {active && <Check className="w-4 h-4" />}
                          {active ? 'กำลังใช้งานอยู่' : 'ใช้ธีมนี้'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPlayLevel(theme.unlockLevelId)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#EFEAE0] text-[#16233B] hover:bg-[#E4DCCE] transition-colors"
                        >
                          <Lock className="w-4 h-4" />
                          ไปเล่นด่านที่ {theme.unlockLevelId}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Profile Frames */}
          <section className="pt-8 border-t border-[#16233B]/10">
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              กรอบโปรไฟล์ลายมงคล
            </h2>
            <p className="text-sm text-[#58616E] mb-6">
              กรอบสัญลักษณ์จะแสดงในหน้าสรุปผลการเล่นและโปรไฟล์ผู้เล่น
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PROFILE_FRAMES.map((frame) => {
                const unlocked = isUnlocked(frame.unlockLevelId);
                const active = progress.activeFrameId === frame.id;
                return (
                  <article
                    key={frame.id}
                    className={`bg-white rounded-2xl p-5 border flex flex-col justify-between text-center ${
                      active ? 'border-[#B8871B] shadow-sm' : 'border-[#16233B]/10'
                    }`}
                  >
                    <div>
                      <div className="mx-auto w-20 h-20 rounded-full bg-[#F7F4EC] p-2 flex items-center justify-center mb-4">
                        <div
                          className={`w-full h-full rounded-full bg-white flex items-center justify-center p-2.5 ${frame.borderClass}`}
                        >
                          <ThaiPieceIcon type="lotus_pink" />
                        </div>
                      </div>
                      <div className="text-xs text-[#58616E]">{frame.patternName}</div>
                      <h3 className="font-display text-base font-semibold text-[#16233B] mt-1">
                        {frame.name}
                      </h3>
                      <p className="text-xs text-[#58616E] mt-1.5 leading-relaxed">
                        {frame.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectFrame(frame.id)}
                          disabled={active}
                          className={`w-full px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                            active
                              ? 'bg-[#145340]/10 text-[#145340] cursor-default'
                              : 'bg-[#16233B] text-white hover:bg-[#253A5E]'
                          }`}
                        >
                          {active ? 'ใช้งานอยู่' : 'ใช้กรอบนี้'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPlayLevel(frame.unlockLevelId)}
                          className="w-full px-3 py-2 text-xs font-medium rounded-lg bg-[#EFEAE0] text-[#16233B] hover:bg-[#E4DCCE] transition-colors"
                        >
                          ปลดล็อกด่าน {frame.unlockLevelId}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          {CULTURAL_STORIES.map((story) => {
            const unlocked = isUnlocked(story.unlockLevelId);
            return (
              <article
                key={story.id}
                className="bg-white rounded-2xl p-6 border border-[#16233B]/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[#F7F4EC] p-2 shrink-0 flex items-center justify-center">
                      <ThaiPieceIcon type={story.accentPiece} />
                    </div>
                    <div>
                      <div className="text-xs text-[#58616E]">
                        {story.category} ·{' '}
                        {unlocked
                          ? 'อ่านได้แล้ว'
                          : `ปลดล็อกเมื่อผ่านด่านที่ ${story.unlockLevelId}`}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#16233B] mt-1">
                        {story.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#58616E] mt-4 leading-relaxed">
                    {story.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#16233B]/8 flex items-center justify-between">
                  <span className="text-xs text-[#58616E]">
                    เนื้อหาให้ความรู้เชิงวัฒนธรรมแบบเป็นกลาง
                  </span>
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => setActiveStory(story)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      อ่านเรื่องราว
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPlayLevel(story.unlockLevelId)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#16233B] bg-[#EFEAE0] hover:bg-[#E4DCCE] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      เล่นด่าน {story.unlockLevelId}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Story Reading Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16233B]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#F7F4EC] rounded-2xl p-6 sm:p-8 border border-[#B8871B] shadow-2xl">
            <div className="flex items-center gap-4 pb-5 border-b border-[#16233B]/10">
              <div className="w-14 h-14 rounded-xl bg-white p-2 shrink-0">
                <ThaiPieceIcon type={activeStory.accentPiece} />
              </div>
              <div>
                <div className="text-xs text-[#B8871B]">{activeStory.category}</div>
                <h2 className="font-display text-2xl font-semibold text-[#16233B]">
                  {activeStory.title}
                </h2>
              </div>
            </div>

            <div className="space-y-4 mt-5 text-sm sm:text-base text-[#1C2430] leading-relaxed">
              {activeStory.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#16233B] hover:bg-[#253A5E] rounded-xl transition-colors"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

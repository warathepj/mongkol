import React from 'react';
import { Play, Star } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import { CULTURAL_STORIES, LEVELS, ZONES, BOARD_THEMES } from '../data/gameData';

interface MapViewProps {
  progress: PlayerProgress;
  onSelectLevel: (levelId: number) => void;
}

export const MapView: React.FC<MapViewProps> = ({ progress, onSelectLevel }) => {
  const totalStars = Object.values(progress.starsByLevel).reduce((sum, s) => sum + s, 0);
  const completedCount = Object.values(progress.starsByLevel).filter((s) => s > 0).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      {/* Clean Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#16233B]/10">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[#B8871B] mb-2">
            บทที่ 1 · 4 พื้นที่วัฒนธรรม · 10 ด่านแรก
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16233B] leading-tight">
            แผนที่ด่านมงคลเรียงใจ
          </h1>
          <p className="text-sm sm:text-base text-[#58616E] mt-3 leading-relaxed">
            เดินทางผ่านสระบัวสงบ เมืองเก่า ท่าน้ำยามค่ำ และวิหารศิลป์ไทย ทุกด่านไม่มีการจำกัดหัวใจ
            สามารถเลือกเล่นซ้ำเพื่อเก็บดาวหรือทดลองเล่นด่านใดก็ได้ทันที
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-sm">
          <div>
            <div className="text-xs text-[#58616E]">ผ่านแล้ว</div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#16233B]">
              {completedCount} / {LEVELS.length}
            </div>
          </div>
          <div className="h-9 w-px bg-[#16233B]/12" />
          <div>
            <div className="text-xs text-[#58616E]">ดาวสะสม</div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#B8871B] inline-flex items-center gap-1.5">
              <Star className="w-5 h-5 fill-[#D9A938] text-[#B8871B]" />
              {totalStars} / {LEVELS.length * 3}
            </div>
          </div>
        </div>
      </div>

      {/* Zones list */}
      <div className="space-y-12 mt-10">
        {ZONES.map((zone, zoneIdx) => {
          const zoneLevels = LEVELS.filter((l) => l.zoneId === zone.id);
          return (
            <section key={zone.id} className="space-y-5">
              {/* Zone Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-[#16233B]/12 shadow-sm min-h-[180px] flex items-end">
                <img
                  src={zone.backdropImage}
                  alt={`บรรยากาศพื้นที่${zone.name}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16233B]/88 via-[#16233B]/45 to-transparent" />
                <div className="relative z-10 w-full p-6 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-xl">
                    <div className="text-xs text-[#F5DC8E] mb-1">
                      พื้นที่ {zoneIdx + 1} · {zone.englishSub}
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                      {zone.name}
                    </h2>
                    <p className="text-sm text-white/85 mt-1.5 leading-relaxed">
                      {zone.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Zone Level Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {zoneLevels.map((lvl) => {
                  const stars = progress.starsByLevel[lvl.id] || 0;
                  const bestScore = progress.bestScoreByLevel[lvl.id] || 0;
                  const story = lvl.unlockStoryId
                    ? CULTURAL_STORIES.find((s) => s.id === lvl.unlockStoryId)
                    : undefined;
                  const themeReward = lvl.unlockPatternId
                    ? BOARD_THEMES.find((t) => t.id === lvl.unlockPatternId)
                    : undefined;
                  const isCurrent = lvl.id === progress.unlockedLevel;

                  return (
                    <article
                      key={lvl.id}
                      className={`bg-white rounded-2xl p-5 border flex flex-col justify-between transition-colors ${
                        isCurrent ? 'border-[#B8871B] shadow-sm' : 'border-[#16233B]/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs text-[#58616E]">
                              ด่านที่ {lvl.id} · {lvl.difficultyLabel} · {lvl.moves} ตาเดิน
                            </div>
                            <h3 className="font-display text-lg font-semibold text-[#16233B] mt-1">
                              {lvl.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= stars
                                    ? 'fill-[#D9A938] text-[#B8871B]'
                                    : 'text-[#D6D0C4]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-sm text-[#58616E] mt-2 leading-relaxed">
                          {lvl.subtitle}
                        </p>

                        {/* Goals as clean unboxed rows */}
                        <div className="mt-4 pt-3 border-t border-[#16233B]/8 space-y-1 text-xs text-[#1C2430]">
                          <div className="text-[#58616E] mb-1">เป้าหมาย:</div>
                          {lvl.goals.map((g, i) => (
                            <div key={i} className="flex items-center justify-between">
                              <span>{g.label}</span>
                              <span className="font-mono tabular-nums text-[#16233B] font-medium">
                                {g.target.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>

                        {(story || themeReward) && (
                          <div className="mt-3 pt-3 border-t border-[#16233B]/8 space-y-1 text-xs">
                            {story && (
                              <div className="text-[#145340]">
                                ปลดล็อกเรื่องราว: {story.title}
                              </div>
                            )}
                            {themeReward && (
                              <div className="text-[#B8871B]">
                                ปลดล็อกธีมกระดาน: {themeReward.name}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 mt-5 pt-3 border-t border-[#16233B]/8">
                        <div className="text-xs text-[#58616E]">
                          {bestScore > 0 ? (
                            <span className="font-mono tabular-nums">
                              สูงสุด {bestScore.toLocaleString()}
                            </span>
                          ) : (
                            <span>ยังไม่เคยเล่น</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectLevel(lvl.id)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                            isCurrent
                              ? 'bg-[#16233B] text-white hover:bg-[#253A5E]'
                              : 'bg-[#EFEAE0] text-[#16233B] hover:bg-[#E4DCCE]'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5" />
                          {stars > 0 ? 'เล่นอีกครั้ง' : 'เล่นด่านนี้'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

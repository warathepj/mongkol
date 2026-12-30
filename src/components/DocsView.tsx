import React, { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import {
  BOOSTER_CATALOG,
  IN_GAME_COPY,
  LEVELS,
  PIECE_CATALOG,
  SPECIAL_CATALOG,
  UI_UX_SPECS,
  ZONES,
  getZoneById,
} from '../data/gameData';
import { CopyEntry } from '../types/game';
import { ThaiPieceIcon } from './ThaiPieceIcon';

interface DocsViewProps {
  onSelectLevel: (levelId: number) => void;
}

type DocSection = 'gdd' | 'items' | 'levels' | 'uiux' | 'copy';

const COPY_CATEGORIES: Array<'ทั้งหมด' | CopyEntry['category']> = [
  'ทั้งหมด',
  'ต้อนรับ',
  'ระหว่างเล่น',
  'ชนะด่าน',
  'แนะนำอย่างสุภาพ',
  'ปลดล็อกรางวัล',
];

export const DocsView: React.FC<DocsViewProps> = ({ onSelectLevel }) => {
  const [section, setSection] = useState<DocSection>('gdd');
  const [copyFilter, setCopyFilter] = useState<'ทั้งหมด' | CopyEntry['category']>('ทั้งหมด');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredCopy =
    copyFilter === 'ทั้งหมด'
      ? IN_GAME_COPY
      : IN_GAME_COPY.filter((c) => c.category === copyFilter);

  const filteredLevels =
    zoneFilter === 'all' ? LEVELS : LEVELS.filter((l) => l.zoneId === zoneFilter);

  const navItems: Array<{ id: DocSection; label: string }> = [
    { id: 'gdd', label: '01. GDD ฉบับย่อ' },
    { id: 'items', label: '02. รายชื่อไอเทมและความสามารถ' },
    { id: 'levels', label: '03. ด่านแรก 10 ด่าน' },
    { id: 'uiux', label: '04. แนวทาง UI/UX' },
    { id: 'copy', label: '05. ข้อความในเกมภาษาไทย' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="pb-8 border-b border-[#16233B]/10">
        <div className="text-xs font-medium text-[#B8871B] mb-2">
          เอกสารประกอบการออกแบบเกม · ครบทั้ง 5 หัวข้อ
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16233B]">
          เอกสารออกแบบเกม “มงคลเรียงใจ”
        </h1>
        <p className="text-sm sm:text-base text-[#58616E] mt-3 max-w-3xl leading-relaxed">
          รวบรวมโครงสร้างเกมแบบกระชับ รายละเอียดชิ้นส่วนและไอเทมพิเศษ ตารางด่านแรก 10 ด่านที่ทดลองเล่นได้จริง
          แนวทาง UI/UX และคลังข้อความภาษาไทยที่สุภาพและเหมาะสมกับธีมไทยร่วมสมัย
        </p>

        {/* Segmented document nav */}
        <div className="flex flex-wrap items-center gap-1.5 mt-6 p-1.5 bg-[#EFEAE0] rounded-xl w-fit">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === item.id
                  ? 'bg-white text-[#16233B] shadow-xs'
                  : 'text-[#58616E] hover:text-[#16233B]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: GDD Summary */}
      {section === 'gdd' && (
        <div className="mt-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { k: 'ชื่อเกม', v: 'มงคลเรียงใจ', note: 'Match-3 สไตล์ไทยร่วมสมัย' },
              { k: 'ขนาดกระดาน', v: '8 × 8 ช่อง', note: 'แตะหรือปัดสลับได้สะดวก' },
              { k: 'กลุ่มผู้เล่น', v: 'ทุกช่วงวัย', note: 'เน้นความผ่อนคลาย ไม่กดดัน' },
              { k: 'โมเดลการเล่น', v: 'เล่นฟรี 100%', note: 'บูสเตอร์เก็บได้จากการเล่นจริง' },
            ].map((stat) => (
              <div key={stat.k} className="bg-white rounded-2xl p-5 border border-[#16233B]/10">
                <div className="text-xs text-[#58616E]">{stat.k}</div>
                <div className="font-display text-xl font-semibold text-[#16233B] mt-1">
                  {stat.v}
                </div>
                <div className="text-xs text-[#58616E] mt-1">{stat.note}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#16233B]/10 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#16233B]">
                แนวคิดหลักและจริยธรรมการออกแบบ
              </h2>
              <p className="text-sm text-[#1C2430] leading-relaxed">
                ผู้เล่นสลับตำแหน่งชิ้นส่วนบนกระดาน 8×8 เพื่อเรียงสัญลักษณ์ชนิดเดียวกันอย่างน้อย 3 ชิ้น
                ในแนวตั้งหรือแนวนอน โดยนำศิลปะและลวดลายไทยมาตีความใหม่ในรูปทรงเรขาคณิต 2D ที่สะอาดตา
                อ่านง่าย และให้ความรู้สึกสงบผ่อนคลาย
              </p>
              <ul className="space-y-2 text-sm text-[#58616E] list-disc pl-5 leading-relaxed">
                <li>หลีกเลี่ยงการใช้ภาพบุคคลจริงหรือวัตถุศักดิ์สิทธิ์จริงในลักษณะไม่เหมาะสม</li>
                <li>ไม่กล่าวอ้างหรือสื่อความหมายว่าวัตถุในเกมมอบพลังพิเศษในชีวิตจริง</li>
                <li>ใช้ดนตรีไทยประยุกต์โทนเพนทาโทนิก ไม่มีเสียงสวดหรือบทสวดในเกม</li>
                <li>ไม่มีระบบล้อเลียน ไม่เร่งขายสินค้า และไม่จำกัดพลังงานแบบลงโทษผู้เล่น</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#16233B]/10 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#16233B]">
                แกนเกมเพลย์และระบบความก้าวหน้า
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <div>
                  <div className="font-semibold text-[#16233B]">1. การจับคู่และสร้างไอเทมพิเศษ</div>
                  <p className="text-[#58616E]">
                    จับคู่ 3 ชิ้นเก็บคะแนน · จับคู่ 4 ชิ้นได้ “แสงธรรม” · จับคู่รูป L/T ได้ “แสงออร่ามงคล” ·
                    จับคู่ 5 ชิ้นตรงได้ “วงล้อบุญ” และสามารถสลับผสานไอเทมพิเศษเข้าด้วยกันได้
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-[#16233B]">2. เป้าหมายด่านที่หลากหลาย</div>
                  <p className="text-[#58616E]">
                    เก็บดอกบัวสามสีและลวดลายเฉพาะ · ทำลายแผ่นหมอก 1–2 ชั้น · ปลดล็อกตลับมงคลที่ผูกริบบิ้นทอง ·
                    ทำคะแนนสะสมภายในจำนวนตาเดินที่กำหนด
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-[#16233B]">3. แผนที่ เรื่องราว และลายมงคล</div>
                  <p className="text-[#58616E]">
                    เดินทางผ่าน 4 พื้นที่ (สวนบัว เมืองเก่า ริมน้ำ วิหารศิลป์ไทย) เพื่อปลดล็อกบทความศิลปะไทย
                    เชิงความรู้ และสะสม “ลายมงคล” สำหรับเปลี่ยนธีมกระดานและกรอบโปรไฟล์
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Items, Specials & Boosters */}
      {section === 'items' && (
        <div className="mt-10 space-y-12">
          <section>
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              ชิ้นส่วนพื้นฐานบนกระดาน (9 สัญลักษณ์)
            </h2>
            <p className="text-sm text-[#58616E] mb-6">
              ออกแบบให้มีรูปทรงและคู่สีแตกต่างชัดเจน เพื่อความอ่านง่ายบนหน้าจอมือถือ (ในแต่ละด่านจะสุ่มเลือกใช้ 5–6 ชนิด)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {PIECE_CATALOG.map((p) => (
                <article
                  key={p.id}
                  className="bg-white rounded-2xl p-5 border border-[#16233B]/10 flex gap-4"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#F7F4EC] p-1.5 shrink-0 flex items-center justify-center">
                    <ThaiPieceIcon type={p.id} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-[#58616E]">{p.colorName}</div>
                    <h3 className="font-display text-base font-semibold text-[#16233B] mt-0.5">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[#1C2430] mt-1.5 leading-relaxed">
                      {p.shortDesc}
                    </p>
                    <p className="text-xs text-[#58616E] mt-1.5 leading-relaxed">
                      {p.symbolism}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="pt-8 border-t border-[#16233B]/10">
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              ไอเทมพิเศษและการผสานคอมโบ
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
              {SPECIAL_CATALOG.map((sp) => (
                <article key={sp.id} className="bg-white rounded-2xl p-5 border border-[#16233B]/10">
                  <div className="text-xs text-[#B8871B] mb-1">
                    {sp.badgeText} · {sp.howToCreate}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#16233B]">
                    {sp.name}
                  </h3>
                  <p className="text-sm text-[#1C2430] mt-2 leading-relaxed">{sp.ability}</p>
                  <p className="text-xs text-[#58616E] mt-2">
                    เอฟเฟกต์ภาพ: {sp.visualEffect}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="pt-8 border-t border-[#16233B]/10">
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              บูสเตอร์สะสมจากการเล่น (ไม่บังคับจ่ายเงิน)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
              {BOOSTER_CATALOG.map((b) => (
                <article key={b.id} className="bg-white rounded-2xl p-5 border border-[#16233B]/10">
                  <div className="text-xs text-[#145340] mb-1">{b.howToEarn}</div>
                  <h3 className="font-display text-lg font-semibold text-[#16233B]">
                    {b.name}
                  </h3>
                  <p className="text-sm text-[#1C2430] mt-2 leading-relaxed">{b.ability}</p>
                  <p className="text-xs text-[#58616E] mt-2">คำแนะนำ: {b.usageNote}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Section 3: First 10 Levels Table */}
      {section === 'levels' && (
        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#16233B]">
                ตารางออกแบบด่านแรก 10 ด่าน
              </h2>
              <p className="text-sm text-[#58616E] mt-1">
                ความยากไต่ระดับอย่างนุ่มนวลตั้งแต่สวนบัวจนถึงบทสรุปวิหารศิลป์ไทย กดปุ่ม “เล่น” เพื่อทดลองเล่นด่านจริงได้ทันที
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 p-1 bg-[#EFEAE0] rounded-lg">
              <button
                type="button"
                onClick={() => setZoneFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  zoneFilter === 'all' ? 'bg-white text-[#16233B]' : 'text-[#58616E]'
                }`}
              >
                ทุกพื้นที่
              </button>
              {ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoneFilter(z.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                    zoneFilter === z.id ? 'bg-white text-[#16233B]' : 'text-[#58616E]'
                  }`}
                >
                  {z.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#16233B]/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#16233B]/10 bg-[#F7F4EC] text-xs text-[#58616E]">
                    <th className="py-3 px-4 font-semibold">ด่าน</th>
                    <th className="py-3 px-4 font-semibold">ชื่อด่าน / พื้นที่</th>
                    <th className="py-3 px-4 font-semibold">ระดับ</th>
                    <th className="py-3 px-4 font-semibold text-right">ตาเดิน</th>
                    <th className="py-3 px-4 font-semibold">เป้าหมายหลัก</th>
                    <th className="py-3 px-4 font-semibold text-right">คะแนน 3 ดาว</th>
                    <th className="py-3 px-4 font-semibold text-right">ทดลอง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16233B]/8">
                  {filteredLevels.map((lvl) => {
                    const zone = getZoneById(lvl.zoneId);
                    return (
                      <tr key={lvl.id} className="hover:bg-[#F7F4EC]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-[#16233B]">
                          {lvl.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#16233B]">{lvl.title}</div>
                          <div className="text-xs text-[#58616E]">
                            {zone.name} · {lvl.palette.length} ลายบนกระดาน
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#58616E] whitespace-nowrap">
                          {lvl.difficultyLabel}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#16233B]">
                          {lvl.moves}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#1C2430]">
                          {lvl.goals.map((g) => `${g.label} (${g.target.toLocaleString()})`).join(' · ')}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-right text-[#B8871B] font-medium">
                          {lvl.starThresholds[2].toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectLevel(lvl.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#16233B] hover:bg-[#253A5E] rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Play className="w-3 h-3" />
                            เล่น
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: UI/UX Guidelines */}
      {section === 'uiux' && (
        <div className="mt-10 space-y-10">
          {/* Palette Swatches */}
          <section>
            <h2 className="font-display text-2xl font-semibold text-[#16233B] mb-2">
              ระบบสีและตัวอักษร (สัดส่วน 60-30-10)
            </h2>
            <p className="text-sm text-[#58616E] mb-5">
              ใช้โทนสีไทยร่วมสมัยที่อ่านสบายตา คงความคมชัดระดับ WCAG AA และไม่ใช้สีสะท้อนแสง
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { name: 'ครีมผ้าไหม (60%)', hex: '#F7F4EC', role: 'พื้นหลังหลัก อ่านสบายตา' },
                { name: 'น้ำเงินเข้มคราม (30%)', hex: '#16233B', role: 'กรอบหัวข้อ ปุ่มหลัก ลายกนก' },
                { name: 'เขียวมรกต (30%)', hex: '#145340', role: 'พื้นที่สวนบัว สถานะสำเร็จ' },
                { name: 'ทองดอกบัว (10%)', hex: '#B8871B', role: 'ดาวสะสม แสงธรรม วงล้อบุญ' },
                { name: 'แดงชาด (10%)', hex: '#A63228', role: 'กรอบลายไทย จุดเน้นเมืองเก่า' },
              ].map((sw) => (
                <div key={sw.hex} className="bg-white rounded-2xl p-4 border border-[#16233B]/10">
                  <div
                    className="w-full h-14 rounded-lg border border-[#16233B]/10 mb-3"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div className="text-sm font-semibold text-[#16233B]">{sw.name}</div>
                  <div className="font-mono text-xs text-[#58616E] mt-0.5">{sw.hex}</div>
                  <div className="text-xs text-[#58616E] mt-1">{sw.role}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Page UX Guidelines */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {UI_UX_SPECS.map((spec) => (
              <article key={spec.page} className="bg-white rounded-2xl p-6 border border-[#16233B]/10">
                <h3 className="font-display text-xl font-semibold text-[#16233B]">
                  {spec.page}
                </h3>
                <p className="text-sm text-[#B8871B] mt-1 mb-4">{spec.purpose}</p>
                <ul className="space-y-2.5 text-sm text-[#1C2430] leading-relaxed list-disc pl-5">
                  {spec.layout.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* Section 5: Polite Thai In-Game Copywriting */}
      {section === 'copy' && (
        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#16233B]">
                ตัวอย่างข้อความในเกมภาษาไทย
              </h2>
              <p className="text-sm text-[#58616E] mt-1">
                น้ำเสียงสุภาพ กระชับ ให้กำลังใจ และเคารพบริบทวัฒนธรรมไทย กดปุ่มคัดลอกเพื่อนำไปใช้งานต่อได้ทันที
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#EFEAE0] rounded-lg w-fit">
            {COPY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCopyFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  copyFilter === cat
                    ? 'bg-white text-[#16233B] shadow-xs'
                    : 'text-[#58616E] hover:text-[#16233B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCopy.map((entry) => (
              <article
                key={entry.id}
                className="bg-white rounded-2xl p-5 border border-[#16233B]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-[#58616E] mb-2">
                    {entry.category} · {entry.context}
                  </div>
                  <p className="font-display text-base sm:text-lg text-[#16233B] leading-relaxed">
                    “{entry.thaiText}”
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#16233B]/8">
                  <span className="text-xs text-[#58616E]">{entry.toneNote}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.id, entry.thaiText)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#16233B] bg-[#EFEAE0] hover:bg-[#E4DCCE] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === entry.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#145340]" />
                        คัดลอกแล้ว
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        คัดลอก
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

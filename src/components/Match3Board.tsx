import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BoardCell,
  BoardTheme,
  BoosterId,
  LevelConfig,
  PieceType,
} from '../types/game';
import {
  BOARD_SIZE,
  analyzeMatchWave,
  applyClearWave,
  applyGravityAndRefill,
  cloneBoard,
  findFirstValidMove,
  generateInitialBoard,
  resolveSpecialSwap,
  shuffleBoardPieces,
} from '../lib/matchEngine';
import { getPieceById } from '../data/gameData';
import { thaiAudio } from '../lib/audio';
import { ThaiPieceIcon } from './ThaiPieceIcon';
import { BoardEffectsCanvas, ParticleFXHandle } from './BoardEffectsCanvas';

export interface BoardProgressUpdate {
  score: number;
  movesLeft: number;
  collected: Partial<Record<PieceType, number>>;
  mistCleared: number;
  locksCleared: number;
  combo: number;
  bannerText?: string;
  matchesCount: number;
}

interface Match3BoardProps {
  level: LevelConfig;
  theme: BoardTheme;
  activeBooster: BoosterId | null;
  onBoosterConsumed: (id: BoosterId) => void;
  onProgressUpdate: (update: BoardProgressUpdate) => void;
  onGameEnd: (status: 'won' | 'lost', finalScore: number, stars: number) => void;
  restartKey: number;
  shuffleSignal: number;
  isGoalCompleteCheck: (state: {
    score: number;
    collected: Partial<Record<PieceType, number>>;
    mistCleared: number;
    locksCleared: number;
  }) => boolean;
}

export const Match3Board: React.FC<Match3BoardProps> = ({
  level,
  theme,
  activeBooster,
  onBoosterConsumed,
  onProgressUpdate,
  onGameEnd,
  restartKey,
  shuffleSignal,
  isGoalCompleteCheck,
}) => {
  const [board, setBoard] = useState<BoardCell[][]>(() => generateInitialBoard(level));
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [hintCoords, setHintCoords] = useState<Set<string>>(new Set());
  const [clearingSet, setClearingSet] = useState<Set<string>>(new Set());
  const [ended, setEnded] = useState(false);

  const fxRef = useRef<ParticleFXHandle | null>(null);
  const pointerStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const statsRef = useRef({
    score: 0,
    movesLeft: level.moves,
    collected: {} as Partial<Record<PieceType, number>>,
    mistCleared: 0,
    locksCleared: 0,
    matchesCount: 0,
  });
  const idleTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  // Reset board on level or restart change
  useEffect(() => {
    const initial = generateInitialBoard(level);
    setBoard(initial);
    setSelected(null);
    setBusy(false);
    setClearingSet(new Set());
    setHintCoords(new Set());
    setEnded(false);
    statsRef.current = {
      score: 0,
      movesLeft: level.moves,
      collected: {},
      mistCleared: 0,
      locksCleared: 0,
      matchesCount: 0,
    };
    onProgressUpdate({
      score: 0,
      movesLeft: level.moves,
      collected: {},
      mistCleared: 0,
      locksCleared: 0,
      combo: 0,
      matchesCount: 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, restartKey]);

  // Trigger free Kanok fan shuffle from PlayView
  useEffect(() => {
    if (shuffleSignal === 0 || ended || busy) return;
    setBoard((prev) => shuffleBoardPieces(prev, level.palette));
    thaiAudio.playSpecial();
    fxRef.current?.celebrateBoard();
    onProgressUpdate({
      ...statsRef.current,
      combo: 0,
      bannerText: 'พัดกนกจัดเรียงชิ้นส่วนใหม่ให้เรียบร้อยแล้ว',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffleSignal]);

  // Gentle hint pulse after 6 seconds idle
  useEffect(() => {
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    setHintCoords(new Set());
    if (busy || ended) return;

    idleTimerRef.current = window.setTimeout(() => {
      setBoard((current) => {
        const move = findFirstValidMove(current);
        if (move) {
          setHintCoords(new Set([`${move[0].r},${move[0].c}`, `${move[1].r},${move[1].c}`]));
        }
        return current;
      });
    }, 6000);

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [board, busy, ended]);

  const computeStars = (score: number): number => {
    if (score >= level.starThresholds[2]) return 3;
    if (score >= level.starThresholds[1]) return 2;
    if (score >= level.starThresholds[0]) return 1;
    return 1;
  };

  const runCascade = useCallback(
    async (
      startingBoard: BoardCell[][],
      initialWave?: ReturnType<typeof analyzeMatchWave>,
      preferredAnchor?: Array<{ r: number; c: number }>
    ) => {
      let currentBoard = startingBoard;
      let combo = 0;
      let wave = initialWave ?? analyzeMatchWave(currentBoard, preferredAnchor);

      while (wave && mountedRef.current) {
        combo++;
        setBusy(true);
        setClearingSet(new Set(wave.clearCoords));

        // Audio & canvas FX
        if (wave.effectEvents.length > 0) {
          thaiAudio.playSpecial();
          wave.effectEvents.forEach((ev) => {
            if (ev.kind === 'beam_h') fxRef.current?.beamRow(ev.r);
            else if (ev.kind === 'beam_v') fxRef.current?.beamCol(ev.c);
            else if (ev.kind === 'cross') {
              fxRef.current?.beamRow(ev.r);
              fxRef.current?.beamCol(ev.c);
            } else if (ev.kind === 'big_cross') {
              for (let d = -1; d <= 1; d++) {
                if (ev.r + d >= 0 && ev.r + d < BOARD_SIZE) fxRef.current?.beamRow(ev.r + d);
                if (ev.c + d >= 0 && ev.c + d < BOARD_SIZE) fxRef.current?.beamCol(ev.c + d);
              }
            } else if (ev.kind === 'aura') {
              fxRef.current?.auraRing(ev.r, ev.c);
            } else if (ev.kind === 'wheel' || ev.kind === 'board_clear') {
              fxRef.current?.celebrateBoard();
            }
          });
        } else {
          thaiAudio.playMatch(combo);
        }

        // Petal bursts on cleared tiles (cap visual load smoothly)
        let burstCount = 0;
        wave.clearCoords.forEach((key) => {
          if (burstCount > 24) return;
          const [r, c] = key.split(',').map(Number);
          const tile = currentBoard[r][c].tile;
          if (tile) {
            const meta = getPieceById(tile.type);
            fxRef.current?.burstPetal(r, c, meta.colorHex, combo >= 2 ? 7 : 5);
            burstCount++;
          }
        });

        await new Promise((res) => setTimeout(res, 195));
        if (!mountedRef.current) return;

        const applied = applyClearWave(currentBoard, wave);
        const comboBonus = 1 + (combo - 1) * 0.35;
        const gainedScore = Math.round(
          (applied.totalTilesCleared * 45 + applied.mistCleared * 60 + applied.locksCleared * 70) *
            comboBonus
        );

        const nextCollected = { ...statsRef.current.collected };
        (Object.keys(applied.clearedPieces) as PieceType[]).forEach((pt) => {
          nextCollected[pt] = (nextCollected[pt] || 0) + (applied.clearedPieces[pt] || 0);
        });

        statsRef.current = {
          ...statsRef.current,
          score: statsRef.current.score + gainedScore,
          collected: nextCollected,
          mistCleared: statsRef.current.mistCleared + applied.mistCleared,
          locksCleared: statsRef.current.locksCleared + applied.locksCleared,
          matchesCount: statsRef.current.matchesCount + 1,
        };

        let bannerText = wave.specialCreatedLabel;
        if (!bannerText && combo >= 2) {
          bannerText =
            combo >= 4
              ? `งดงามมาก · ต่อเนื่อง ${combo} จังหวะ`
              : `งดงามและต่อเนื่อง · คอมโบ ${combo}×`;
        }

        onProgressUpdate({
          ...statsRef.current,
          combo,
          bannerText,
        });

        setClearingSet(new Set());
        currentBoard = applyGravityAndRefill(applied.nextBoard, level.palette);
        setBoard(currentBoard);

        await new Promise((res) => setTimeout(res, 210));
        if (!mountedRef.current) return;

        wave = analyzeMatchWave(currentBoard);
      }

      // Check victory / out-of-moves
      const won = isGoalCompleteCheck({
        score: statsRef.current.score,
        collected: statsRef.current.collected,
        mistCleared: statsRef.current.mistCleared,
        locksCleared: statsRef.current.locksCleared,
      });

      if (won) {
        setEnded(true);
        setBusy(false);
        thaiAudio.playWin();
        fxRef.current?.celebrateBoard();
        const stars = computeStars(statsRef.current.score);
        window.setTimeout(() => {
          if (mountedRef.current) onGameEnd('won', statsRef.current.score, stars);
        }, 420);
        return;
      }

      if (statsRef.current.movesLeft <= 0) {
        setEnded(true);
        setBusy(false);
        thaiAudio.playFail();
        window.setTimeout(() => {
          if (mountedRef.current) onGameEnd('lost', statsRef.current.score, 0);
        }, 380);
        return;
      }

      // Auto-shuffle if stuck with no valid moves
      if (!findFirstValidMove(currentBoard)) {
        const reshuffled = shuffleBoardPieces(currentBoard, level.palette);
        setBoard(reshuffled);
        onProgressUpdate({
          ...statsRef.current,
          combo: 0,
          bannerText: 'กำลังจัดเรียงชิ้นส่วนใหม่ให้เหมาะสำหรับการเล่นต่อไป',
        });
      }

      setBusy(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level, isGoalCompleteCheck, onGameEnd, onProgressUpdate]
  );

  const attemptSwap = useCallback(
    async (a: { r: number; c: number }, b: { r: number; c: number }) => {
      if (busy || ended) return;
      const dist = Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
      if (dist !== 1) return;

      const cellA = board[a.r][a.c];
      const cellB = board[b.r][b.c];
      if (cellA.locked || cellB.locked || !cellA.tile || !cellB.tile) {
        thaiAudio.playInvalid();
        setSelected(null);
        return;
      }

      setSelected(null);
      setHintCoords(new Set());
      setBusy(true);
      thaiAudio.playSwap();

      // Check special swap first (wheel + anything, or double special)
      const specialWave = resolveSpecialSwap(board, a, b);
      if (specialWave) {
        statsRef.current = {
          ...statsRef.current,
          movesLeft: Math.max(0, statsRef.current.movesLeft - 1),
        };
        onProgressUpdate({ ...statsRef.current, combo: 0 });
        await runCascade(board, specialWave);
        return;
      }

      // Normal swap
      const swapped = cloneBoard(board);
      const temp = swapped[a.r][a.c].tile;
      swapped[a.r][a.c].tile = swapped[b.r][b.c].tile;
      swapped[b.r][b.c].tile = temp;
      setBoard(swapped);

      await new Promise((res) => setTimeout(res, 115));
      if (!mountedRef.current) return;

      const wave = analyzeMatchWave(swapped, [a, b]);
      if (!wave) {
        // Revert politely
        thaiAudio.playInvalid();
        setBoard(board);
        await new Promise((res) => setTimeout(res, 110));
        setBusy(false);
        return;
      }

      const nextMoves = Math.max(0, statsRef.current.movesLeft - 1);
      statsRef.current = { ...statsRef.current, movesLeft: nextMoves };
      const lowMoveHint =
        nextMoves === 3 ? 'เหลืออีก 3 ตาเดิน — ลองมองหาโอกาสจับคู่ 4 ชิ้นดูนะคะ' : undefined;
      onProgressUpdate({ ...statsRef.current, combo: 0, bannerText: lowMoveHint });

      await runCascade(swapped, wave, [a, b]);
    },
    [board, busy, ended, onProgressUpdate, runCascade]
  );

  const handleCellClick = async (r: number, c: number) => {
    if (busy || ended) return;

    // Handle active targeted booster
    if (activeBooster === 'bell_chime') {
      const targetCell = board[r][c];
      if (!targetCell.tile && !targetCell.locked && targetCell.mist === 0) return;
      thaiAudio.playBoosterBell();
      fxRef.current?.auraRing(r, c);
      fxRef.current?.burstPetal(r, c, '#E6B83A', 12);
      onBoosterConsumed('bell_chime');
      const wave = {
        clearCoords: new Set([`${r},${c}`]),
        spawnSpecials: [],
        effectEvents: [],
        specialCreatedLabel: 'ระฆังก้องฟ้าทำงานเรียบร้อย',
      };
      await runCascade(board, wave);
      return;
    }

    if (activeBooster === 'dawn_beam') {
      const targetCell = board[r][c];
      if (!targetCell.tile || targetCell.locked || targetCell.tile.special === 'wheel') return;
      const next = cloneBoard(board);
      next[r][c].tile = {
        ...targetCell.tile,
        special: Math.random() > 0.5 ? 'beam_h' : 'beam_v',
        isNew: true,
      };
      setBoard(next);
      thaiAudio.playSpecial();
      fxRef.current?.auraRing(r, c);
      onBoosterConsumed('dawn_beam');
      onProgressUpdate({
        ...statsRef.current,
        combo: 0,
        bannerText: 'แสงอรุณเปลี่ยนชิ้นส่วนเป็น “แสงธรรม” แล้ว',
      });
      return;
    }

    // Standard selection / click-to-swap
    if (board[r][c].locked) {
      thaiAudio.playInvalid();
      return;
    }

    if (!selected) {
      thaiAudio.playSelect();
      setSelected({ r, c });
      return;
    }

    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }

    const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
    if (dist === 1) {
      await attemptSwap(selected, { r, c });
    } else {
      thaiAudio.playSelect();
      setSelected({ r, c });
    }
  };

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (busy || ended || activeBooster) return;
    pointerStartRef.current = { r, c, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || busy || ended || activeBooster) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const threshold = 22;

    if (Math.max(absX, absY) >= threshold) {
      let tr = start.r;
      let tc = start.c;
      if (absX > absY) {
        tc += dx > 0 ? 1 : -1;
      } else {
        tr += dy > 0 ? 1 : -1;
      }
      if (tr >= 0 && tr < BOARD_SIZE && tc >= 0 && tc < BOARD_SIZE) {
        attemptSwap({ r: start.r, c: start.c }, { r: tr, c: tc });
      }
    }
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[540px] aspect-square rounded-2xl p-2 sm:p-3 shadow-xl select-none touch-none"
      style={{
        backgroundColor: theme.boardBg,
        border: `3px solid ${theme.boardBorder}`,
      }}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        pointerStartRef.current = null;
      }}
    >
      {/* Subtle inner golden corner accent lines */}
      <div
        className="absolute inset-1.5 rounded-xl pointer-events-none opacity-45"
        style={{ border: `1px solid ${theme.accentHex}` }}
      />

      <BoardEffectsCanvas ref={fxRef} />

      <div className="relative z-10 grid grid-cols-8 grid-rows-8 gap-1 w-full h-full">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const key = `${r},${c}`;
            const isSelected = selected?.r === r && selected?.c === c;
            const isHint = hintCoords.has(key);
            const isClearing = clearingSet.has(key);
            const isEven = (r + c) % 2 === 0;
            const tile = cell.tile;

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCellClick(r, c)}
                onPointerDown={(e) => handlePointerDown(r, c, e)}
                aria-label={
                  tile
                    ? `${getPieceById(tile.type).name}${cell.locked ? ' (ติดตลับมงคล)' : ''}${
                        cell.mist > 0 ? ` (มีหมอก ${cell.mist} ชั้น)` : ''
                      }`
                    : `ช่องว่าง ${r + 1},${c + 1}`
                }
                className={`relative flex items-center justify-center rounded-lg transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A938] ${
                  isSelected
                    ? 'ring-2 ring-[#D9A938] scale-105 z-20'
                    : activeBooster === 'bell_chime' || activeBooster === 'dawn_beam'
                    ? 'hover:ring-2 hover:ring-[#D9A938] cursor-crosshair'
                    : 'hover:scale-[1.03] active:scale-95'
                }`}
                style={{
                  backgroundColor: isEven ? theme.cellLight : theme.cellDark,
                }}
              >
                {/* Mist layer (1 or 2 layers) */}
                {cell.mist > 0 && (
                  <div
                    className="absolute inset-0 rounded-lg pointer-events-none border"
                    style={{
                      backgroundColor: theme.mistFill,
                      borderColor: cell.mist === 2 ? '#9FB3C2' : '#C7D3DA',
                      boxShadow:
                        cell.mist === 2 ? 'inset 0 0 0 2px rgba(255,255,255,0.65)' : undefined,
                    }}
                  >
                    {cell.mist === 2 && (
                      <span className="absolute top-0.5 right-1 text-[9px] font-mono font-semibold text-[#16233B]/75">
                        2
                      </span>
                    )}
                  </div>
                )}

                {/* Piece SVG */}
                {tile && (
                  <div
                    key={tile.id}
                    className={`w-[92%] h-[92%] relative z-10 ${
                      isClearing
                        ? 'anim-clear-out'
                        : tile.isNew
                        ? 'anim-pop-in'
                        : tile.justDropped
                        ? 'anim-drop-in'
                        : isHint
                        ? 'anim-hint'
                        : ''
                    }`}
                  >
                    <ThaiPieceIcon type={tile.type} special={tile.special} />
                  </div>
                )}

                {/* Golden ribbon casket lock overlay */}
                {cell.locked && (
                  <div className="absolute inset-0 z-20 pointer-events-none rounded-lg border-2 border-[#D9A938] bg-[#16233B]/10 flex items-center justify-center">
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#D9A938]/90" />
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-[#D9A938]/90" />
                    <span className="w-3.5 h-3.5 rotate-45 bg-[#D9A938] border border-[#16233B] block" />
                  </div>
                )}

                {/* Gentle hint glow border */}
                {isHint && !isSelected && (
                  <div className="absolute inset-0 rounded-lg pointer-events-none ring-2 ring-[#D9A938]/85" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

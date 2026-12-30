import { BoardCell, LevelConfig, PieceType, SpecialType, TileEntity } from '../types/game';

export const BOARD_SIZE = 8;

let tileSeq = 1;
export function createTile(type: PieceType, special: SpecialType = 'none', isNew = false): TileEntity {
  return {
    id: `t_${tileSeq++}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    special,
    isNew,
    isClearing: false,
    justDropped: false,
  };
}

export function cloneBoard(board: BoardCell[][]): BoardCell[][] {
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      tile: cell.tile ? { ...cell.tile } : null,
    }))
  );
}

function randomPiece(palette: PieceType[]): PieceType {
  return palette[Math.floor(Math.random() * palette.length)];
}

export interface RunGroup {
  cells: Array<{ r: number; c: number }>;
  orientation: 'h' | 'v';
  type: PieceType;
}

export function findRuns(board: BoardCell[][]): RunGroup[] {
  const runs: RunGroup[] = [];

  // Horizontal
  for (let r = 0; r < BOARD_SIZE; r++) {
    let c = 0;
    while (c < BOARD_SIZE) {
      const t = board[r][c].tile;
      if (!t || t.special === 'wheel') {
        c++;
        continue;
      }
      let end = c + 1;
      while (
        end < BOARD_SIZE &&
        board[r][end].tile &&
        board[r][end].tile!.special !== 'wheel' &&
        board[r][end].tile!.type === t.type
      ) {
        end++;
      }
      if (end - c >= 3) {
        const cells = [];
        for (let k = c; k < end; k++) cells.push({ r, c: k });
        runs.push({ cells, orientation: 'h', type: t.type });
      }
      c = end;
    }
  }

  // Vertical
  for (let c = 0; c < BOARD_SIZE; c++) {
    let r = 0;
    while (r < BOARD_SIZE) {
      const t = board[r][c].tile;
      if (!t || t.special === 'wheel') {
        r++;
        continue;
      }
      let end = r + 1;
      while (
        end < BOARD_SIZE &&
        board[end][c].tile &&
        board[end][c].tile!.special !== 'wheel' &&
        board[end][c].tile!.type === t.type
      ) {
        end++;
      }
      if (end - r >= 3) {
        const cells = [];
        for (let k = r; k < end; k++) cells.push({ r: k, c });
        runs.push({ cells, orientation: 'v', type: t.type });
      }
      r = end;
    }
  }

  return runs;
}

export function findFirstValidMove(
  board: BoardCell[][]
): [{ r: number; c: number }, { r: number; c: number }] | null {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c].locked || !board[r][c].tile) continue;
      const dirs = [
        [0, 1],
        [1, 0],
      ];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= BOARD_SIZE || nc >= BOARD_SIZE) continue;
        if (board[nr][nc].locked || !board[nr][nc].tile) continue;

        const a = board[r][c].tile!;
        const b = board[nr][nc].tile!;

        // Special wheel or double special is always valid
        if (
          a.special === 'wheel' ||
          b.special === 'wheel' ||
          (a.special !== 'none' && b.special !== 'none')
        ) {
          return [
            { r, c },
            { r: nr, c: nc },
          ];
        }

        // Temporarily swap
        board[r][c].tile = b;
        board[nr][nc].tile = a;
        const hasMatch = findRuns(board).length > 0;
        board[r][c].tile = a;
        board[nr][nc].tile = b;

        if (hasMatch) {
          return [
            { r, c },
            { r: nr, c: nc },
          ];
        }
      }
    }
  }
  return null;
}

export function generateInitialBoard(level: LevelConfig): BoardCell[][] {
  const mistMap = new Map<string, number>();
  (level.mistCells || []).forEach((m) => {
    mistMap.set(`${m.row},${m.col}`, m.layers ?? 1);
  });
  const lockSet = new Set<string>();
  (level.lockCells || []).forEach((l) => {
    lockSet.add(`${l.row},${l.col}`);
  });

  for (let attempt = 0; attempt < 25; attempt++) {
    const board: BoardCell[][] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      const row: BoardCell[] = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        // Avoid creating immediate 3-in-a-row
        const forbidden = new Set<PieceType>();
        if (
          c >= 2 &&
          row[c - 1].tile &&
          row[c - 2].tile &&
          row[c - 1].tile!.type === row[c - 2].tile!.type
        ) {
          forbidden.add(row[c - 1].tile!.type);
        }
        if (
          r >= 2 &&
          board[r - 1][c].tile &&
          board[r - 2][c].tile &&
          board[r - 1][c].tile!.type === board[r - 2][c].tile!.type
        ) {
          forbidden.add(board[r - 1][c].tile!.type);
        }
        const candidates = level.palette.filter((p) => !forbidden.has(p));
        const type = randomPiece(candidates.length > 0 ? candidates : level.palette);

        row.push({
          row: r,
          col: c,
          tile: createTile(type, 'none', false),
          mist: mistMap.get(`${r},${c}`) || 0,
          locked: lockSet.has(`${r},${c}`),
        });
      }
      board.push(row);
    }

    if (findFirstValidMove(board)) {
      return board;
    }
  }

  // Fallback
  const board: BoardCell[][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row: BoardCell[] = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      row.push({
        row: r,
        col: c,
        tile: createTile(randomPiece(level.palette), 'none', false),
        mist: mistMap.get(`${r},${c}`) || 0,
        locked: lockSet.has(`${r},${c}`),
      });
    }
    board.push(row);
  }
  return board;
}

export function shuffleBoardPieces(board: BoardCell[][], palette: PieceType[]): BoardCell[][] {
  const next = cloneBoard(board);
  const movableCoords: Array<{ r: number; c: number }> = [];
  const movableTiles: TileEntity[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = next[r][c];
      if (!cell.locked && cell.tile && cell.tile.special === 'none') {
        movableCoords.push({ r, c });
        movableTiles.push(cell.tile);
      }
    }
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    // Fisher-Yates shuffle
    for (let i = movableTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [movableTiles[i], movableTiles[j]] = [movableTiles[j], movableTiles[i]];
    }
    movableCoords.forEach((coord, i) => {
      next[coord.r][coord.c].tile = { ...movableTiles[i], isNew: true };
    });

    if (findRuns(next).length === 0 && findFirstValidMove(next)) {
      return next;
    }
  }

  // Ensure at least one valid playable triad if super unlucky
  if (movableCoords.length >= 3) {
    const pickType = palette[0];
    next[movableCoords[0].r][movableCoords[0].c].tile = createTile(pickType, 'none', true);
    next[movableCoords[1].r][movableCoords[1].c].tile = createTile(pickType, 'none', true);
    next[movableCoords[2].r][movableCoords[2].c].tile = createTile(pickType, 'none', true);
  }
  return next;
}

export interface ClearWaveResult {
  clearCoords: Set<string>;
  spawnSpecials: Array<{ r: number; c: number; type: PieceType; special: SpecialType }>;
  effectEvents: Array<{
    kind: 'beam_h' | 'beam_v' | 'aura' | 'wheel' | 'cross' | 'big_cross' | 'board_clear';
    r: number;
    c: number;
    color?: PieceType;
  }>;
  specialCreatedLabel?: string;
}

// Compute clears + new specials for standard match runs (with chain reaction of existing specials)
export function analyzeMatchWave(
  board: BoardCell[][],
  preferredAnchor?: Array<{ r: number; c: number }>
): ClearWaveResult | null {
  const runs = findRuns(board);
  if (runs.length === 0) return null;

  const clearCoords = new Set<string>();
  const spawnSpecials: Array<{ r: number; c: number; type: PieceType; special: SpecialType }> = [];
  const effectEvents: ClearWaveResult['effectEvents'] = [];
  const claimedSpawns = new Set<string>();

  // Group intersecting runs of the same piece type to spot L / T intersections
  const used = new Set<number>();
  const clusters: RunGroup[][] = [];

  for (let i = 0; i < runs.length; i++) {
    if (used.has(i)) continue;
    const cluster: RunGroup[] = [runs[i]];
    used.add(i);
    let expanded = true;
    while (expanded) {
      expanded = false;
      for (let j = 0; j < runs.length; j++) {
        if (used.has(j) || runs[j].type !== runs[i].type) continue;
        const overlaps = runs[j].cells.some((c1) =>
          cluster.some((gr) => gr.cells.some((c2) => c2.r === c1.r && c2.c === c1.c))
        );
        if (overlaps) {
          cluster.push(runs[j]);
          used.add(j);
          expanded = true;
        }
      }
    }
    clusters.push(cluster);
  }

  let specialCreatedLabel: string | undefined;

  for (const cluster of clusters) {
    const allCells: Array<{ r: number; c: number }> = [];
    const seen = new Set<string>();
    let maxRunLen = 0;
    let hasH = false;
    let hasV = false;

    for (const run of cluster) {
      if (run.orientation === 'h') hasH = true;
      if (run.orientation === 'v') hasV = true;
      if (run.cells.length > maxRunLen) maxRunLen = run.cells.length;
      for (const cell of run.cells) {
        const key = `${cell.r},${cell.c}`;
        clearCoords.add(key);
        if (!seen.has(key)) {
          seen.add(key);
          allCells.push(cell);
        }
      }
    }

    const pieceType = cluster[0].type;
    let newSpecial: SpecialType = 'none';

    if (maxRunLen >= 5) {
      newSpecial = 'wheel';
      specialCreatedLabel = 'ได้รับ “วงล้อบุญ” — สลับกับลายใดก็ได้เพื่อเก็บทั้งกระดาน';
    } else if (hasH && hasV && allCells.length >= 5) {
      newSpecial = 'aura';
      if (!specialCreatedLabel) {
        specialCreatedLabel = 'ได้รับ “แสงออร่ามงคล” — เคลียร์รอบข้างขนาด 3×3';
      }
    } else if (maxRunLen === 4) {
      const refRun = cluster.find((r) => r.cells.length === 4) || cluster[0];
      newSpecial = refRun.orientation === 'h' ? 'beam_h' : 'beam_v';
      if (!specialCreatedLabel) {
        specialCreatedLabel = 'ได้รับ “แสงธรรม” — สลับเพื่อเคลียร์ทั้งแถว';
      }
    }

    if (newSpecial !== 'none') {
      // Place special at player's swapped tile if inside this cluster, else middle cell
      let anchor =
        preferredAnchor &&
        allCells.find((cell) =>
          preferredAnchor.some((p) => p.r === cell.r && p.c === cell.c)
        );
      if (!anchor) {
        anchor = allCells[Math.floor(allCells.length / 2)];
      }
      const key = `${anchor.r},${anchor.c}`;
      if (!claimedSpawns.has(key) && !board[anchor.r][anchor.c].locked) {
        claimedSpawns.add(key);
        spawnSpecials.push({
          r: anchor.r,
          c: anchor.c,
          type: pieceType,
          special: newSpecial,
        });
      }
    }
  }

  // Trigger chain reactions for any existing specials caught in clearCoords
  expandSpecialChain(board, clearCoords, effectEvents, claimedSpawns);

  return { clearCoords, spawnSpecials, effectEvents, specialCreatedLabel };
}

export function expandSpecialChain(
  board: BoardCell[][],
  clearCoords: Set<string>,
  effectEvents: ClearWaveResult['effectEvents'],
  skipCoords: Set<string> = new Set()
) {
  const triggered = new Set<string>();
  const queue = Array.from(clearCoords);

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (triggered.has(key) || skipCoords.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    const tile = board[r]?.[c]?.tile;
    if (!tile || tile.special === 'none') continue;

    triggered.add(key);

    if (tile.special === 'beam_h') {
      effectEvents.push({ kind: 'beam_h', r, c, color: tile.type });
      for (let cc = 0; cc < BOARD_SIZE; cc++) {
        const nk = `${r},${cc}`;
        if (!clearCoords.has(nk)) {
          clearCoords.add(nk);
          queue.push(nk);
        }
      }
    } else if (tile.special === 'beam_v') {
      effectEvents.push({ kind: 'beam_v', r, c, color: tile.type });
      for (let rr = 0; rr < BOARD_SIZE; rr++) {
        const nk = `${rr},${c}`;
        if (!clearCoords.has(nk)) {
          clearCoords.add(nk);
          queue.push(nk);
        }
      }
    } else if (tile.special === 'aura') {
      effectEvents.push({ kind: 'aura', r, c, color: tile.type });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr >= 0 && rr < BOARD_SIZE && cc >= 0 && cc < BOARD_SIZE) {
            const nk = `${rr},${cc}`;
            if (!clearCoords.has(nk)) {
              clearCoords.add(nk);
              queue.push(nk);
            }
          }
        }
      }
    } else if (tile.special === 'wheel') {
      effectEvents.push({ kind: 'wheel', r, c, color: tile.type });
      // Pick most abundant type currently on board
      const counts = new Map<PieceType, number>();
      for (let rr = 0; rr < BOARD_SIZE; rr++) {
        for (let cc = 0; cc < BOARD_SIZE; cc++) {
          const t = board[rr][cc].tile;
          if (t && t.special !== 'wheel') {
            counts.set(t.type, (counts.get(t.type) || 0) + 1);
          }
        }
      }
      let bestType: PieceType = tile.type;
      let bestCount = -1;
      counts.forEach((cnt, t) => {
        if (cnt > bestCount) {
          bestCount = cnt;
          bestType = t;
        }
      });
      for (let rr = 0; rr < BOARD_SIZE; rr++) {
        for (let cc = 0; cc < BOARD_SIZE; cc++) {
          if (board[rr][cc].tile?.type === bestType) {
            const nk = `${rr},${cc}`;
            if (!clearCoords.has(nk)) {
              clearCoords.add(nk);
              queue.push(nk);
            }
          }
        }
      }
    }
  }
}

export function resolveSpecialSwap(
  board: BoardCell[][],
  a: { r: number; c: number },
  b: { r: number; c: number }
): ClearWaveResult | null {
  const tileA = board[a.r][a.c].tile;
  const tileB = board[b.r][b.c].tile;
  if (!tileA || !tileB) return null;

  const isWheelA = tileA.special === 'wheel';
  const isWheelB = tileB.special === 'wheel';
  const isSpecA = tileA.special !== 'none';
  const isSpecB = tileB.special !== 'none';

  const clearCoords = new Set<string>();
  const effectEvents: ClearWaveResult['effectEvents'] = [];

  if (isWheelA && isWheelB) {
    // Full board clear!
    effectEvents.push({ kind: 'board_clear', r: b.r, c: b.c });
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        clearCoords.add(`${r},${c}`);
      }
    }
    return {
      clearCoords,
      spawnSpecials: [],
      effectEvents,
      specialCreatedLabel: 'วงล้อบุญผสาน — กลีบบัวโปรยทั่วกระดาน',
    };
  }

  if (isWheelA || isWheelB) {
    const wheelPos = isWheelA ? a : b;
    const otherTile = isWheelA ? tileB : tileA;
    const targetType = otherTile.type;
    clearCoords.add(`${wheelPos.r},${wheelPos.c}`);
    effectEvents.push({ kind: 'wheel', r: wheelPos.r, c: wheelPos.c, color: targetType });
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c].tile?.type === targetType) {
          clearCoords.add(`${r},${c}`);
        }
      }
    }
    expandSpecialChain(board, clearCoords, effectEvents);
    return {
      clearCoords,
      spawnSpecials: [],
      effectEvents,
      specialCreatedLabel: 'วงล้อบุญรวบรวมชิ้นส่วนทั้งกระดาน',
    };
  }

  if (isSpecA && isSpecB) {
    const hasAura = tileA.special === 'aura' || tileB.special === 'aura';
    if (hasAura) {
      // Giant 3-row x 3-col cross!
      effectEvents.push({ kind: 'big_cross', r: b.r, c: b.c });
      for (let dr = -1; dr <= 1; dr++) {
        const rr = b.r + dr;
        if (rr >= 0 && rr < BOARD_SIZE) {
          for (let c = 0; c < BOARD_SIZE; c++) clearCoords.add(`${rr},${c}`);
        }
      }
      for (let dc = -1; dc <= 1; dc++) {
        const cc = b.c + dc;
        if (cc >= 0 && cc < BOARD_SIZE) {
          for (let r = 0; r < BOARD_SIZE; r++) clearCoords.add(`${r},${cc}`);
        }
      }
      expandSpecialChain(board, clearCoords, effectEvents);
      return {
        clearCoords,
        spawnSpecials: [],
        effectEvents,
        specialCreatedLabel: 'ผสานแสงธรรมและแสงออร่ามงคลสำเร็จ',
      };
    }

    // Beam + Beam = Cross beam!
    effectEvents.push({ kind: 'cross', r: b.r, c: b.c });
    for (let c = 0; c < BOARD_SIZE; c++) clearCoords.add(`${b.r},${c}`);
    for (let r = 0; r < BOARD_SIZE; r++) clearCoords.add(`${r},${b.c}`);
    expandSpecialChain(board, clearCoords, effectEvents);
    return {
      clearCoords,
      spawnSpecials: [],
      effectEvents,
      specialCreatedLabel: 'ผสานแสงธรรมคู่ — เคลียร์ทั้งแถวและคอลัมน์',
    };
  }

  return null;
}

export interface AppliedClearStats {
  nextBoard: BoardCell[][];
  clearedPieces: Partial<Record<PieceType, number>>;
  mistCleared: number;
  locksCleared: number;
  totalTilesCleared: number;
}

export function applyClearWave(
  board: BoardCell[][],
  wave: ClearWaveResult
): AppliedClearStats {
  const nextBoard = cloneBoard(board);
  const clearedPieces: Partial<Record<PieceType, number>> = {};
  let mistCleared = 0;
  let locksCleared = 0;
  let totalTilesCleared = 0;

  wave.clearCoords.forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    const cell = nextBoard[r][c];

    if (cell.locked) {
      cell.locked = false;
      locksCleared++;
      // Removing the golden ribbon lock protects the piece inside this turn
      return;
    }

    if (cell.mist > 0) {
      cell.mist--;
      mistCleared++;
    }

    if (cell.tile) {
      clearedPieces[cell.tile.type] = (clearedPieces[cell.tile.type] || 0) + 1;
      totalTilesCleared++;
      cell.tile = null;
    }
  });

  // Place newly forged specials
  for (const sp of wave.spawnSpecials) {
    nextBoard[sp.r][sp.c].tile = createTile(sp.type, sp.special, true);
  }

  return { nextBoard, clearedPieces, mistCleared, locksCleared, totalTilesCleared };
}

export function applyGravityAndRefill(
  board: BoardCell[][],
  palette: PieceType[]
): BoardCell[][] {
  const next = cloneBoard(board);

  for (let c = 0; c < BOARD_SIZE; c++) {
    // Move unlocked tiles down around empty slots
    let writeRow = BOARD_SIZE - 1;
    for (let r = BOARD_SIZE - 1; r >= 0; r--) {
      const cell = next[r][c];
      if (cell.locked) {
        // Locked cells stay in place; reset drop pointer above them if needed
        if (writeRow >= r) writeRow = r - 1;
        continue;
      }
      if (cell.tile) {
        while (writeRow > r && next[writeRow][c].locked) {
          writeRow--;
        }
        if (writeRow !== r) {
          next[writeRow][c].tile = { ...cell.tile, justDropped: true, isNew: false, isClearing: false };
          cell.tile = null;
        } else {
          cell.tile = { ...cell.tile, justDropped: false, isNew: false, isClearing: false };
        }
        writeRow--;
      }
    }

    // Refill remaining empty unlocked cells from top
    for (let r = writeRow; r >= 0; r--) {
      if (!next[r][c].locked && !next[r][c].tile) {
        next[r][c].tile = {
          ...createTile(randomPiece(palette), 'none', true),
          justDropped: true,
        };
      }
    }
  }

  return next;
}

import shuffle from './shuffle';

export const BOARD_SIZE = 6;

const buildBoardItems = (allItems, selectedMode = 'normal', fixedItems = null) => {
  if (!allItems || allItems.length === 0) {
    return { error: 'Błąd: Brak wczytanych przedmiotów.', items: null };
  }

  if (fixedItems && fixedItems.length === BOARD_SIZE * BOARD_SIZE) {
    const finalItems = fixedItems.map((name) =>
      allItems.find((item) => item.name === name.replace(/_/g, ' '))
    );
    if (finalItems.some((item) => !item)) {
      return { error: 'Błąd: Kod planszy zawiera nieznane przedmioty.', items: null };
    }
    return { error: null, items: finalItems };
  }

  if (selectedMode === 'easy') {
    const required2 = BOARD_SIZE * (BOARD_SIZE / 2);
    const required1 = BOARD_SIZE * (BOARD_SIZE / 2);

    if (BOARD_SIZE % 2 !== 0) {
      return {
        error: 'Błąd: Tryb łatwy jest dostępny tylko dla parzystych rozmiarów planszy (np. 6x6).',
        items: null,
      };
    }

    const itemsByWeight = {
      1: shuffle(allItems.filter((item) => item.weight === 1)),
      2: shuffle(allItems.filter((item) => item.weight === 2)),
    };

    if (itemsByWeight[1].length < required1 || itemsByWeight[2].length < required2) {
      return {
        error: 'Błąd: Za mało przedmiotów difficulty 1 lub 2 dla trybu łatwego. Użyj trybu Normalnego.',
        items: null,
      };
    }

    const board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
    const rowCount = { 1: Array(BOARD_SIZE).fill(0), 2: Array(BOARD_SIZE).fill(0) };
    const colCount = { 1: Array(BOARD_SIZE).fill(0), 2: Array(BOARD_SIZE).fill(0) };
    const usedIndices = { 1: [], 2: [] };
    const MAX_COUNT = BOARD_SIZE / 2;

    const getAvailableItem = (weight) => {
      const itemIndex = itemsByWeight[weight].findIndex(
        (_, index) => !usedIndices[weight].includes(index)
      );
      if (itemIndex > -1) {
        const item = itemsByWeight[weight][itemIndex];
        usedIndices[weight].push(itemIndex);
        return item;
      }
      return null;
    };

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        let selectedWeight;

        const count1r = rowCount[1][r];
        const count2r = rowCount[2][r];
        const count1c = colCount[1][c];
        const count2c = colCount[2][c];

        const mustBe2Row = count2r < MAX_COUNT && count1r === MAX_COUNT;
        const mustBe2Col = count2c < MAX_COUNT && count1c === MAX_COUNT;
        const mustBe1Row = count1r < MAX_COUNT && count2r === MAX_COUNT;
        const mustBe1Col = count1c < MAX_COUNT && count2c === MAX_COUNT;

        if (mustBe2Row || mustBe2Col) {
          selectedWeight = 2;
        } else if (mustBe1Row || mustBe1Col) {
          selectedWeight = 1;
        } else {
          const canBe2 = count2r < MAX_COUNT && count2c < MAX_COUNT;
          const canBe1 = count1r < MAX_COUNT && count1c < MAX_COUNT;

          if (canBe2 && canBe1) {
            const remaining1 = required1 - usedIndices[1].length;
            const remaining2 = required2 - usedIndices[2].length;

            if (remaining1 > 0 && remaining2 > 0) {
              selectedWeight = remaining1 / (remaining1 + remaining2) > Math.random() ? 1 : 2;
            } else if (remaining1 > 0) {
              selectedWeight = 1;
            } else if (remaining2 > 0) {
              selectedWeight = 2;
            } else {
              return { error: 'Błąd: Nieoczekiwane wyczerpanie przedmiotów!', items: null };
            }
          } else if (canBe2) {
            selectedWeight = 2;
          } else if (canBe1) {
            selectedWeight = 1;
          } else {
            return {
              error: 'Błąd: Niespełnione warunki 3x difficulty 1 i 3x difficulty 2. Zresetuj planszę.',
              items: null,
            };
          }
        }

        let item = getAvailableItem(selectedWeight);
        if (!item) {
          const otherWeight = selectedWeight === 1 ? 2 : 1;
          const otherItem = getAvailableItem(otherWeight);
          if (
            otherItem &&
            rowCount[otherWeight][r] < MAX_COUNT &&
            colCount[otherWeight][c] < MAX_COUNT
          ) {
            selectedWeight = otherWeight;
            item = otherItem;
          } else {
            return {
              error: 'Błąd: Wyczerpano dostępne przedmioty lub kolizja z rozkładem 3x3! Spróbuj ponownie.',
              items: null,
            };
          }
        }

        board[r][c] = item;
        rowCount[selectedWeight][r]++;
        colCount[selectedWeight][c]++;
      }
    }

    return { error: null, items: board.flat() };
  }

  const required3 = BOARD_SIZE;
  const required2 = 15;
  const required1 = BOARD_SIZE * BOARD_SIZE - required3 - required2;

  const itemsByWeight = {
    1: shuffle(allItems.filter((item) => item.weight === 1)),
    2: shuffle(allItems.filter((item) => item.weight === 2)),
    3: shuffle(allItems.filter((item) => item.weight === 3)),
  };

  if (itemsByWeight[3].length < required3) {
    return {
      error: `Błąd: Za mało przedmiotów difficulty 3. Potrzeba ${required3}.`,
      items: null,
    };
  }

  if (itemsByWeight[1].length < required1 || itemsByWeight[2].length < required2) {
    return {
      error: 'Błąd: Za mało przedmiotów difficulty 1 lub 2 dla trybu normalnego.',
      items: null,
    };
  }

  const MIN_WEIGHT_1 = 2;
  const MAX_WEIGHT_1 = 3;
  const MIN_WEIGHT_2 = 2;
  const MAX_WEIGHT_2 = 3;

  const weightGrid = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
  const colIndices = shuffle(Array.from({ length: BOARD_SIZE }, (_, i) => i));

  for (let r = 0; r < BOARD_SIZE; r++) {
    weightGrid[r][colIndices[r]] = 3;
  }

  const rowCount = { 1: Array(BOARD_SIZE).fill(0), 2: Array(BOARD_SIZE).fill(0) };
  const colCount = { 1: Array(BOARD_SIZE).fill(0), 2: Array(BOARD_SIZE).fill(0) };

  const emptyCells = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (weightGrid[r][c] === null) {
        emptyCells.push([r, c]);
      }
    }
  }

  const canPlaceWeight = (w, r, c, used1, used2) => {
    const maxW = w === 1 ? MAX_WEIGHT_1 : MAX_WEIGHT_2;
    const minW = w === 1 ? MIN_WEIGHT_1 : MIN_WEIGHT_2;
    const reqW = w === 1 ? required1 : required2;
    const usedW = w === 1 ? used1 : used2;

    if (usedW >= reqW) return false;
    if (rowCount[w][r] >= maxW || colCount[w][c] >= maxW) return false;

    const remainingInRow = Array.from({ length: BOARD_SIZE }, (_, col) =>
      col !== c && weightGrid[r][col] === null ? 1 : 0
    ).reduce((a, b) => a + b, 1);

    const remainingInCol = Array.from({ length: BOARD_SIZE }, (_, row) =>
      row !== r && weightGrid[row][c] === null ? 1 : 0
    ).reduce((a, b) => a + b, 1);

    const nextRowW = rowCount[w][r] + 1;
    const nextColW = colCount[w][c] + 1;
    const remRowAfter = remainingInRow - 1;
    const remColAfter = remainingInCol - 1;

    if (nextRowW + remRowAfter < minW || nextColW + remColAfter < minW) {
      return false;
    }

    return true;
  };

  const solveWeights = (idx, used1, used2) => {
    if (idx === emptyCells.length) {
      return used1 === required1 && used2 === required2;
    }

    const [r, c] = emptyCells[idx];
    const candidates = Math.random() < 0.5 ? [1, 2] : [2, 1];

    for (const w of candidates) {
      if (!canPlaceWeight(w, r, c, used1, used2)) continue;

      weightGrid[r][c] = w;
      rowCount[w][r]++;
      colCount[w][c]++;

      const nextUsed1 = used1 + (w === 1 ? 1 : 0);
      const nextUsed2 = used2 + (w === 2 ? 1 : 0);

      if (solveWeights(idx + 1, nextUsed1, nextUsed2)) {
        return true;
      }

      weightGrid[r][c] = null;
      rowCount[w][r]--;
      colCount[w][c]--;
    }

    return false;
  };

  if (!solveWeights(0, 0, 0)) {
    return {
      error: 'Błąd: Nie udało się ułożyć poprawnego rozkładu planszy. Spróbuj ponownie.',
      items: null,
    };
  }

  const poolByWeight = {
    1: itemsByWeight[1].slice(0, required1),
    2: itemsByWeight[2].slice(0, required2),
    3: itemsByWeight[3].slice(0, required3),
  };
  const cursors = { 1: 0, 2: 0, 3: 0 };

  const finalItems = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const w = weightGrid[r][c];
      finalItems.push(poolByWeight[w][cursors[w]++]);
    }
  }

  return { error: null, items: finalItems };
};

export function calculateWinIndices(completedSet, size = BOARD_SIZE) {
  const winIndices = new Set();

  for (let r = 0; r < size; r++) {
    const rowIndices = Array.from({ length: size }, (_, c) => r * size + c);
    if (rowIndices.every((idx) => completedSet.has(idx))) {
      rowIndices.forEach((idx) => winIndices.add(idx));
    }
  }

  for (let c = 0; c < size; c++) {
    const colIndices = Array.from({ length: size }, (_, r) => r * size + c);
    if (colIndices.every((idx) => completedSet.has(idx))) {
      colIndices.forEach((idx) => winIndices.add(idx));
    }
  }

  return winIndices;
}

export default buildBoardItems;
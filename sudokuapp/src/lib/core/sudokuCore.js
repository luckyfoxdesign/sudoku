import {
    generateSudokuGridWithMetadata,
    getBlockRange,
} from "@luckyfoxdesign/sudoku-generator";

/**
 * Генерирует новую судоку-сетку с флагами isDeafault и hasError для каждой ячейки
 * @returns {Array<Array<Object>>} Сетка 9x9 с метаданными ячеек
 */
export function initializeGrid() {
    const grid = generateSudokuGridWithMetadata();
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c].chosenValue != 0) {
                grid[r][c].isDeafault = true;
            } else {
                grid[r][c].isDeafault = false;
            }
            grid[r][c].hasError = false;
        }
    }
    return grid;
}

/**
 * Проверяет, есть ли значение в блоке 3x3
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @param {number} row - Строка ячейки
 * @param {number} col - Столбец ячейки
 * @param {number} value - Проверяемое значение
 * @returns {boolean} true, если значение уже есть в блоке
 */
export function isInBlock(grid, row, col, value) {
    const rows = getBlockRange(row);
    const columns = getBlockRange(col);

    for (const r of rows) {
        for (const c of columns) {
            if (r === row && c === col) continue;
            if (grid[r][c].chosenValue === value) return true;
        }
    }
    return false;
}

/**
 * Проверяет, есть ли значение в столбце
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @param {number} row - Строка ячейки
 * @param {number} col - Столбец ячейки
 * @param {number} value - Проверяемое значение
 * @returns {boolean} true, если значение уже есть в столбце
 */
export function isInColumn(grid, row, col, value) {
    for (let i = 0; i < 9; i++) {
        if (i === row) continue;
        if (grid[i][col].chosenValue === value) {
            return true;
        }
    }
    return false;
}

/**
 * Проверяет, есть ли значение в строке
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @param {number} row - Строка ячейки
 * @param {number} col - Столбец ячейки
 * @param {number} value - Проверяемое значение
 * @returns {boolean} true, если значение уже есть в строке
 */
export function isInRow(grid, row, col, value) {
    for (let i = 0; i < 9; i++) {
        if (i === col) continue;
        if (grid[row][i].chosenValue === value) {
            return true;
        }
    }
    return false;
}

/**
 * Проверяет, нарушает ли значение правила судоку (строка/столбец/блок)
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @param {number} row - Строка ячейки
 * @param {number} col - Столбец ячейки
 * @param {number} value - Проверяемое значение
 * @returns {boolean} true, если значение нарушает правила
 */
export function isValueConflicting(grid, row, col, value) {
    return isInRow(grid, row, col, value) ||
           isInColumn(grid, row, col, value) ||
           isInBlock(grid, row, col, value);
}

/**
 * Проверяет наличие конфликтов для конкретной ячейки по всем правилам судоку
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @param {number} row - Строка ячейки
 * @param {number} col - Столбец ячейки
 * @returns {boolean} true, если ячейка имеет конфликт
 */
export function hasCellConflict(grid, row, col) {
    const value = grid[row][col].chosenValue;
    if (value === 0 || value === "") return false;

    // Проверка строки
    for (let c = 0; c < 9; c++) {
        if (c === col) continue;
        if (grid[row][c].chosenValue === value) return true;
    }

    // Проверка столбца
    for (let r = 0; r < 9; r++) {
        if (r === row) continue;
        if (grid[r][col].chosenValue === value) return true;
    }

    // Проверка блока 3x3
    const blockRows = getBlockRange(row);
    const blockCols = getBlockRange(col);
    for (const r of blockRows) {
        for (const c of blockCols) {
            if (r === row && c === col) continue;
            if (grid[r][c].chosenValue === value) return true;
        }
    }

    return false;
}

/**
 * Проверяет наличие хотя бы одного конфликта во всей сетке
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @returns {boolean} true, если есть хотя бы один конфликт
 */
export function hasAnyError(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (hasCellConflict(grid, r, c)) return true;
        }
    }
    return false;
}

/**
 * Проверяет, заполнены ли все ячейки сетки
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @returns {boolean} true, если все ячейки заполнены
 */
export function isGameComplete(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c].chosenValue === 0 || grid[r][c].chosenValue === "") {
                return false;
            }
        }
    }
    return true;
}

/**
 * Проверяет наличие хотя бы одного пользовательского ввода в сетке
 * @param {Array<Array<Object>>} grid - Сетка игры
 * @returns {boolean} true, если есть пользовательский ввод
 */
export function hasUserInput(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (
                !grid[r][c].isDeafault &&
                grid[r][c].chosenValue !== 0 &&
                grid[r][c].chosenValue !== ""
            ) {
                return true;
            }
        }
    }
    return false;
}

<script>
    import HowToPlay from "$lib/components/HowToPlay.svelte";
    import { getBlockRange } from "@luckyfoxdesign/sudoku-generator";
    import Header from "$lib/components/Header.svelte";
    import GameControls from "$lib/components/GameControls.svelte";

    import { i18n } from "$lib/i18n/i18n.svelte";
    import {
        initializeGrid,
        hasCellConflict as coreHasCellConflict,
        hasAnyError as coreHasAnyError,
        isGameComplete as coreIsGameComplete,
        hasUserInput as coreHasUserInput,
    } from "$lib/core/sudokuCore.js";
    import {
        trackGameStart,
        trackGameComplete,
        trackGameOver,
        trackMakeError,
        trackNewGame,
        trackRestartGame,
        trackSelectCell,
        trackFillDigit,
        trackClearCell,
    } from "$lib/utils/analytics.js";

    const { t } = $derived(i18n);

    let gameGrid = $state(loadGameFromStorage());
    let currentBlock = $state([]);

    let currentRow = $state(-1);
    let currentCol = $state(-1);
    let selectedRow = $state(-1);
    let selectedCol = $state(-1);

    // Загружаем состояние игры из localStorage
    const savedState = loadGameStateFromStorage();
    let isStarted = $state(savedState.isStarted);
    let errorsCount = $state(savedState.errorsCount);
    let isGameOver = $state(savedState.isGameOver);
    const MAX_ERRORS = 3;

    /** Проверяет наличие хотя бы одного пользовательского ввода в сетке */
    function hasUserInput() {
        return coreHasUserInput(gameGrid);
    }

    // Сохранять игру при изменении поля, только если есть пользовательский ввод
    $effect(() => {
        if (hasUserInput()) {
            saveGameToStorage(gameGrid);
        }
    });

    // Сохранять состояние игры при изменении
    $effect(() => {
        saveGameStateToStorage({
            isStarted,
            errorsCount,
            isGameOver,
        });
    });

    /** Запускает новую игру: инициализирует сетку, сбрасывает ошибки и очищает localStorage */
    function startGame() {
        gameGrid = initializeGrid();
        errorsCount = 0;
        isGameOver = false;
        isStarted = true;
        // Очистить сохраненную игру и состояние, так как начинаем новую
        if (typeof localStorage !== "undefined") {
            localStorage.removeItem("sudoku-game");
            localStorage.removeItem("sudoku-game-state");
        }
        trackGameStart();
    }

    /** Загружает сохранённую игру из localStorage или создаёт новую */
    function loadGameFromStorage() {
        if (typeof localStorage !== "undefined") {
            const saved = localStorage.getItem("sudoku-game");
            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch (e) {
                    return initializeGrid();
                }
            }
        }
        return initializeGrid();
    }

    /** Сохраняет текущую сетку в localStorage */
    function saveGameToStorage(grid) {
        if (typeof localStorage !== "undefined") {
            localStorage.setItem("sudoku-game", JSON.stringify(grid));
        }
    }

    /** Загружает состояние игры (isStarted, errorsCount, isGameOver) из localStorage */
    function loadGameStateFromStorage() {
        if (typeof localStorage !== "undefined") {
            const savedGame = localStorage.getItem("sudoku-game");
            const saved = localStorage.getItem("sudoku-game-state");

            // Если нет сохраненной игры, то isStarted должен быть false
            if (!savedGame) {
                return {
                    isStarted: false,
                    errorsCount: 0,
                    isGameOver: false,
                };
            }

            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch (e) {
                    return {
                        isStarted: false,
                        errorsCount: 0,
                        isGameOver: false,
                    };
                }
            }
        }
        return { isStarted: false, errorsCount: 0, isGameOver: false };
    }

    /** Сохраняет состояние игры в localStorage */
    function saveGameStateToStorage(state) {
        if (typeof localStorage !== "undefined") {
            localStorage.setItem("sudoku-game-state", JSON.stringify(state));
        }
    }

    /** Начинает новую игру: генерирует новую сетку и сбрасывает все параметры */
    function newGame() {
        gameGrid = initializeGrid();
        selectedRow = -1;
        selectedCol = -1;
        errorsCount = 0;
        isGameOver = false;
        isStarted = true;
        // Очистить сохраненную игру и состояние, так как начинаем новую
        if (typeof localStorage !== "undefined") {
            localStorage.removeItem("sudoku-game");
            localStorage.removeItem("sudoku-game-state");
        }
        trackNewGame();
    }

    /** Перезапускает текущую игру: очищает пользовательские значения, сохраняя исходные числа */
    function restartGame() {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (!gameGrid[r][c].isDeafault) {
                    gameGrid[r][c].chosenValue = 0;
                    gameGrid[r][c].hasError = false;
                }
            }
        }
        errorsCount = 0;
        isGameOver = false;
        saveGameToStorage(gameGrid);
        trackRestartGame();
    }

    /** Выбирает ячейку для ввода значения */
    function selectCell(col, row, inputMethod = "click") {
        selectedRow = row;
        selectedCol = col;
        trackSelectCell(col, row, inputMethod);
    }

    /** Проверяет наличие конфликтов для конкретной ячейки по всем правилам судоку */
    function hasCellConflict(row, col) {
        return coreHasCellConflict(gameGrid, row, col);
    }

    /** Валидирует ячейку при потере фокуса: считает ошибки и проверяет game over */
    function validateCell(row, col) {
        if (gameGrid[row][col].isDeafault) return;
        if (isGameOver) return;

        const hasConflict = hasCellConflict(row, col);
        const hadError = gameGrid[row][col].hasError;

        // Считаем ошибку только если это новая ошибка (не была помечена ранее)
        if (hasConflict && !hadError) {
            errorsCount++;
            trackMakeError(errorsCount);
            if (errorsCount >= MAX_ERRORS) {
                isGameOver = true;
                trackGameOver(errorsCount);
            }
        }

        gameGrid[row][col].hasError = hasConflict;
    }

    /** Заполняет выбранную ячейку значением (1-9), проверяет завершение игры */
    function fillValue(i, inputMethod = "click") {
        if (isGameOver) return;

        if (selectedRow === -1 || selectedCol === -1) {
            return;
        }

        if (gameGrid[selectedRow][selectedCol].isDeafault) {
            return;
        }

        // Записываем значение в любом случае
        gameGrid[selectedRow][selectedCol].chosenValue = i;
        // Сбрасываем ошибку - она будет проверена при blur
        gameGrid[selectedRow][selectedCol].hasError = false;
        trackFillDigit(i, inputMethod);

        // Check if game is complete (только если нет ошибок)
        if (isGameComplete() && !hasAnyError()) {
            trackGameComplete();
        }
    }

    /** Проверяет наличие хотя бы одного конфликта во всей сетке */
    function hasAnyError() {
        return coreHasAnyError(gameGrid);
    }

    /** Проверяет, заполнены ли все ячейки сетки */
    function isGameComplete() {
        return coreIsGameComplete(gameGrid);
    }

    /** Устанавливает текущие координаты для подсветки строки/столбца при наведении */
    function setCurrentColAndRow(col, row) {
        currentCol = col;
        currentRow = row;
    }

    /** Вычисляет и сохраняет координаты ячеек текущего блока 3x3 для подсветки */
    function setCurrentBlock(col, row) {
        const rows = getBlockRange(row);
        const cols = getBlockRange(col);
        currentBlock = [];
        for (const r of rows) {
            for (const c of cols) {
                const double = [r, c];
                currentBlock.push(double);
            }
        }
    }

    /** Проверяет, находится ли ячейка в текущем блоке для подсветки */
    function isHoveredCellIsInBlockToHighlight(col, row) {
        if (currentBlock.length != 0) {
            for (const block of currentBlock) {
                if (block[0] === row && block[1] === col) {
                    return true;
                }
            }
        }
        return false;
    }

    /** Проверяет, является ли ячейка исходной (незаполняемой пользователем) */
    function isDefault(col, row) {
        if (gameGrid[row][col].isDeafault) return true;
        return false;
    }

    /** Проверяет, что ячейка НЕ является текущей выбранной (для подсветки) */
    function isHoveredCellSelected(col, row) {
        if (col != selectedCol || row != selectedRow) return true;
        return false;
    }

    /** Проверяет, находится ли ячейка на той же строке или столбце, что и текущая */
    function isColAndRowIsOnTheSamePositionAsHoveredCell(col, row) {
        if (col === currentCol || row === currentRow) return true;
        return false;
    }

    /** Определяет, нужно ли подсвечивать ячейку (строка/столбец/блок текущей) */
    function highlightRowColumnAndBlock(col, row) {
        if (
            (isColAndRowIsOnTheSamePositionAsHoveredCell(col, row) ||
                isHoveredCellIsInBlockToHighlight(col, row)) &&
            isHoveredCellSelected(col, row)
        )
            return true;
        return false;
    }

    /** Очищает значение в выбранной ячейке (если она редактируемая) */
    function clearCell(inputMethod = "click") {
        if (selectedRow === -1 || selectedCol === -1) {
            return;
        }

        if (gameGrid[selectedRow][selectedCol].isDeafault) {
            return;
        }
        if (
            gameGrid[selectedRow][selectedCol].chosenValue != "" ||
            gameGrid[selectedRow][selectedCol].chosenValue != 0
        ) {
            gameGrid[selectedRow][selectedCol].chosenValue = "";
            gameGrid[selectedRow][selectedCol].hasError = false;
            trackClearCell(inputMethod);
        }
    }

    /** Обработчик клавиатуры: стрелки для навигации, цифры для ввода, Backspace/Delete для очистки */
    function handleKeydown(event) {
        // Если нет выбранной ячейки, выбрать первую доступную
        if (selectedRow === -1 || selectedCol === -1) {
            selectCell(0, 0, "keyboard");
            return;
        }

        switch (event.key) {
            case " ":
                // Предотвратить активацию кнопки пробелом
                event.preventDefault();
                break;
            case "ArrowUp":
                event.preventDefault();
                if (selectedRow > 0)
                    selectCell(selectedCol, selectedRow - 1, "keyboard");
                break;
            case "ArrowDown":
                event.preventDefault();
                if (selectedRow < 8)
                    selectCell(selectedCol, selectedRow + 1, "keyboard");
                break;
            case "ArrowLeft":
                event.preventDefault();
                if (selectedCol > 0)
                    selectCell(selectedCol - 1, selectedRow, "keyboard");
                break;
            case "ArrowRight":
                event.preventDefault();
                if (selectedCol < 8)
                    selectCell(selectedCol + 1, selectedRow, "keyboard");
                break;
            case "1":
            case "2":
            case "3":
            case "4":
            case "5":
            case "6":
            case "7":
            case "8":
            case "9":
                event.preventDefault();
                fillValue(parseInt(event.key), "keyboard");
                break;
            case "Backspace":
            case "Delete":
                event.preventDefault();
                clearCell("keyboard");
                break;
            case "Escape":
                event.preventDefault();
                selectedRow = -1;
                selectedCol = -1;
                break;
        }
    }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="mx-0 my-4 sm:mx-0 md:mx-16">
    <Header />
    <main class="flex flex-col lg:flex-row md:gap-x-8">
        <article
            aria-label="Sudoku game board"
            class="relative rounded-2xl bg-gray-50 dark:bg-blue-950 p-2 sm:p-6 md:p-8 rounded-t-2xl mt-4 w-fit"
        >
            <div
                class:hidden={isStarted && !isGameOver}
                class="flex flex-col items-center justify-center absolute inset-0 dark:bg-indigo-950 bg-gray-100 border-2 border-indigo-900 rounded-xl z-10 opacity-95"
            >
                {#if isGameOver}
                    <p class="text-2xl md:text-4xl font-bold text-red-500 mb-4">
                        {t.ui.gameOver}
                    </p>
                {/if}
                <button
                    onclick={isGameOver ? newGame : startGame}
                    class="px-6 py-4 rounded-lg text-2xl md:text-4xl
                    bg-green-500 text-white cursor-pointer hover:bg-green-600"
                >
                    {isGameOver ? t.ui.newGame : t.ui.startGame}
                </button>
            </div>
            <GameControls {newGame} {restartGame} {clearCell} {fillValue} />
            <div
                class="w-min text-lg sm:text-2xl md:text-3xl font-medium mt-4"
                role="grid"
                aria-label="Sudoku puzzle grid"
            >
                {#each gameGrid as er, row}
                    {#if row == 0}
                        <div
                            class="border-t border-gray-400 dark:border-indigo-500"
                        ></div>
                    {/if}
                    <div class="flex">
                        {#each er as pp, col}
                            <div class="flex flex-row">
                                {#if col == 0}
                                    <div
                                        class="border-l border-gray-400 dark:border-indigo-500"
                                    ></div>
                                {/if}
                                <button
                                    type="button"
                                    role="gridcell"
                                    aria-label="Row {row + 1}, Column {col +
                                        1}, {pp.chosenValue != 0
                                        ? `Value ${pp.chosenValue}`
                                        : 'Empty'}{isDefault(col, row)
                                        ? ', Fixed'
                                        : ''}{pp.hasError ? ', Invalid' : ''}"
                                    aria-readonly={isDefault(col, row)}
                                    aria-invalid={pp.hasError}
                                    tabindex={col === selectedCol &&
                                    row === selectedRow
                                        ? 0
                                        : -1}
                                    onclick={() => selectCell(col, row)}
                                    onmouseover={() => (
                                        setCurrentBlock(col, row),
                                        setCurrentColAndRow(col, row)
                                    )}
                                    onfocus={() => selectCell(col, row)}
                                    onblur={() => validateCell(row, col)}
                                    class:dark:bg-indigo-500={col ===
                                        selectedCol && row === selectedRow}
                                    class:bg-gray-400={col === selectedCol &&
                                        row === selectedRow}
                                    class:border-4={col === selectedCol &&
                                        row === selectedRow}
                                    class:dark:bg-indigo-800={highlightRowColumnAndBlock(
                                        col,
                                        row,
                                    )}
                                    class:bg-gray-200={highlightRowColumnAndBlock(
                                        col,
                                        row,
                                    )}
                                    class:dark:text-indigo-400={isDefault(
                                        col,
                                        row,
                                    )}
                                    class:text-red-500={pp.hasError}
                                    class:dark:text-red-400={pp.hasError}
                                    class="w-9.5 h-9.5 sm:w-14 sm:h-14 md:w-15 md:h-15 border border-gray-100 dark:border-indigo-900 hover:bg-gray-400 hover:dark:bg-indigo-500 text-center content-center cursor-pointer"
                                >
                                    {#if pp.chosenValue != 0}{pp.chosenValue}{:else}&nbsp;{/if}
                                </button>
                                {#if (col + 1) % 3 == 0}
                                    <div
                                        class="border-r border-gray-400 dark:border-indigo-500"
                                    ></div>
                                {/if}
                            </div>
                        {/each}
                    </div>
                    {#if (row + 1) % 3 == 0}
                        <div
                            class="border-b border-gray-400 dark:border-indigo-500"
                        ></div>
                    {/if}
                {/each}
            </div>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-3">
                {t.ui.errorsCount.replace("{count}", errorsCount)} — {t.ui
                    .errorsLimit}
            </p>
        </article>
        <aside aria-label="Game instructions">
            <HowToPlay />
        </aside>
    </main>
</div>

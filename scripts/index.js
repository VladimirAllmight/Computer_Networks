let secretNumber, attempts, maxAttempts, min, max;
let gameActive = false;
let modal, music, musicBtn, volume;
let minInput, maxInput, guessInput, historyList, resultText, temperature, lifeBar, guessBtn, startGame, restartBtn;

const modalElement = document.getElementById("welcomeModal");

document.addEventListener("DOMContentLoaded", () => {
    try {
        modal = new bootstrap.Modal(modalElement);
        modal.show();
        
        minInput = document.getElementById("min");
        maxInput = document.getElementById("max");
        guessInput = document.getElementById("guessInput");
        historyList = document.getElementById("historyList");
        resultText = document.getElementById("resultText");
        temperature = document.getElementById("temperature");
        lifeBar = document.getElementById("lifeBar");
        guessBtn = document.getElementById("guessBtn");
        startGame = document.getElementById("startGame");
        restartBtn = document.getElementById("restartBtn");
        music = document.getElementById("music");
        musicBtn = document.getElementById("musicBtn");
        volume = document.getElementById("volume");
        
        if (!modalElement || !music || !guessBtn || !startGame || !restartBtn) {
            throw new Error("Не удалось загрузить необходимые элементы страницы");
        }
        initEventListeners();
    } catch (error) {
        console.error("Ошибка инициализации:", error);
        showMessage("Ошибка загрузки игры. Пожалуйста, обновите страницу.");
    }
});

function initEventListeners() {
    try {
        if (music && volume) {
            music.volume = volume.value;
            volume.oninput = () => {
                music.volume = volume.value;
            };
        }
        if (musicBtn) {
            musicBtn.onclick = () => {
                if (music.paused) {
                    music.play().catch(e => console.error("Не удалось воспроизвести музыку:", e));
                } else {
                    music.pause();
                }
            };
        }
        if (modalElement) {
            modalElement.addEventListener("click", () => {
                if (modal) modal.hide();
            });
        }
        if (startGame) startGame.onclick = startGameHandler;
        if (guessBtn) guessBtn.onclick = guessHandler;
        if (restartBtn) restartBtn.onclick = restartGameHandler;
        document.addEventListener("keydown", handleKeyPress);
    } catch (error) {
        console.error("Ошибка инициализации обработчиков:", error);
        showMessage("Ошибка настройки игры");
    }
}

function startGameHandler() {
    try {
        min = Math.floor(parseFloat(minInput?.value));
        max = Math.floor(parseFloat(maxInput?.value));
        if (isNaN(min) || isNaN(max) || min >= max) {
            throw new Error("Некорректный диапазон");
        }
        secretNumber = Math.floor(Math.random() * (max - min + 1)) + min;
        maxAttempts = Math.floor(Math.log2(max - min + 1)) + 1;
        attempts = maxAttempts;
        gameActive = true;
        
        if (guessInput) {
            guessInput.style.display = "block";
            guessInput.value = "";
            guessInput.disabled = false;
            guessInput.focus();
        }
        if (guessBtn) guessBtn.disabled = false;
        if (restartBtn) restartBtn.style.display = "none";
        if (historyList) historyList.innerHTML = "";
        if (temperature) {
            temperature.innerText = "";
            temperature.className = "";
        }
        if (resultText) resultText.innerText = "Игра началась!";
        
        updateLife();
        console.log("Загадано число:", secretNumber);
    } catch (error) {
        console.error("Ошибка начала игры:", error);
        showMessage(error.message || "Ошибка при запуске игры");
    }
}

function guessHandler() {
    try {
        if (!gameActive) {
            showMessage("Сначала начните новую игру!");
            return;
        }
        if (!guessInput) throw new Error("Поле ввода не найдено");
        const guess = Math.floor(parseFloat(guessInput.value));
        if (isNaN(guess)) {
            throw new Error("Введите число");
        }
        if (guess < min || guess > max) {
            throw new Error("Число вне диапазона");
        }
        if (!Number.isInteger(guess)) {
            throw new Error("Введите целое число");
        }
        if (guess === secretNumber) {
            win();
            endGame();
            return;
        }
        
        attempts--;
        addHistory(guess);
        temperatureHint(guess);
        updateLife(); 
        
        if (resultText) {
            resultText.innerText = guess > secretNumber ? "Загаданное число меньше" : "Загаданное число больше";
        }
        shake();
        if (guessInput) guessInput.value = "";
        if (attempts <= 0) {
            if (resultText) {
                resultText.innerText = `Вы проиграли. Загаданное число: ${secretNumber}`;
            }
            if (temperature) {
                temperature.innerText = "";
                temperature.className = "";
            }
            endGame();
        }
    } catch (error) {
        console.error("Ошибка при проверке числа:", error);
        showMessage(error.message || "Ошибка ввода");
        shake();
    }
}

function endGame() {
    gameActive = false;
    if (guessInput) {
        guessInput.disabled = true;
        guessInput.value = "";
    }
    if (guessBtn) guessBtn.disabled = true;
    if (restartBtn) {
        restartBtn.style.display = "block";
        restartBtn.focus();
    }
}

function restartGameHandler() {
    try {
        if (minInput && maxInput) {
            startGameHandler();
        } else {
            showMessage("Пожалуйста, начните игру заново через кнопку 'Начать игру'");
        }
    } catch (error) {
        console.error("Ошибка рестарта:", error);
        showMessage("Ошибка при перезапуске игры");
    }
}

function handleKeyPress(e) {
    try {
        if (e.key === "Enter" && !gameActive) {
            e.preventDefault();
            showMessage("Сначала начните новую игру!");
            return;
        }
        switch(e.key) {
            case "Enter":
                e.preventDefault();
                if (gameActive && guessBtn && !guessBtn.disabled) {
                    guessBtn.click();
                }
                break;
            case "s":
            case "S":
                e.preventDefault();
                startGame?.click();
                break;
            case "m":
            case "M":
                e.preventDefault();
                musicBtn?.click();
                break;
            case "r":
            case "R":
                e.preventDefault();
                if (restartBtn && restartBtn.style.display === "block") {
                    restartBtn.click();
                }
                break;
            case 'Escape':
                const modalWelcome = bootstrap.Modal.getInstance(document.getElementById('welcomeModal'));
                if (modalWelcome) modalWelcome.hide();
                const modalRules = bootstrap.Modal.getInstance(document.getElementById('rulesModal'));
                if (modalRules) modalRules.hide();
                break;
        }
    } catch (error) {
        console.error("Ошибка обработки клавиши:", error);
    }
}

function updateLife() {
    if (!lifeBar || maxAttempts === undefined || maxAttempts === 0) 
        return;
    
    const current = Math.max(0, attempts);
    const percent = (current / maxAttempts) * 100;
    
    lifeBar.style.width = percent + "%";
    lifeBar.innerText = current + " " + getAttemptsText(current);
    lifeBar.className = "progress-bar bg-success";
}

function getAttemptsText(n) {
    if (n === 1) return "попытка";
    if (n >= 2 && n <= 4) return "попытки";
    return "попыток";
}

function win() {
    try {
        if (resultText) resultText.innerText = "🎉 Победа! Вы угадали! 🎉";
        if (temperature) temperature.innerText = "🏆 Великолепно! 🏆";
        document.body.classList.add("victory");
        setTimeout(() => document.body.classList.remove("victory"), 1000);
        updateLife;
    } catch (error) {
        console.error("Ошибка при победе:", error);
    }
}

function showMessage(text) {
    try {
        if (resultText) resultText.innerText = text;
    } catch (error) {
        console.error("Ошибка показа сообщения:", error);
    }
}

function shake() {
    try {
        const block = document.querySelector(".game-block");
        if (block) {
            block.classList.add("shake");
            setTimeout(() => block.classList.remove("shake"), 300);
        }
    } catch (error) {
        console.error("Ошибка анимации:", error);
    }
}

function addHistory(guess) {
    if (!historyList || !secretNumber) return;
    
    const span = document.createElement("span");
    span.className = "badge bg-light text-dark border";
    
    if (guess > secretNumber) {
        span.innerText = `число > ${guess}`;
        span.title = "Загаданное число меньше";
    } else if (guess < secretNumber) {
        span.innerText = `число < ${guess}`;
        span.title = "Загаданное число больше";
    } else {
        span.innerText = `✓${guess}`;
        span.className = "badge bg-success text-white border-0";
    }
    
    historyList.prepend(span);
    
    if (historyList.children.length > 10) {
        historyList.removeChild(historyList.lastChild);
    }
}

function temperatureHint(guess) {
    if (!temperature || !secretNumber) return;
    
    const diff = Math.abs(guess - secretNumber);
    const range = max - min;
    
    // Адаптивные пороги (зависят от диапазона)
    const veryHot = Math.max(1, Math.floor(range * 0.05));
    const warm = Math.max(3, Math.floor(range * 0.15));
    const cool = Math.max(6, Math.floor(range * 0.30));
    
    temperature.className = "";
    
    if (diff <= veryHot) {
        temperature.innerText = "🔥 Очень горячо";
        temperature.classList.add("hot");
    } else if (diff <= warm) {
        temperature.innerText = "🌡 Тепло";
        temperature.classList.add("warm");
    } else if (diff <= cool) {
        temperature.innerText = "💧 Прохладно";
        temperature.classList.add("cool");
    } else {
        temperature.innerText = "❄ Холодно";
        temperature.classList.add("cold");
    }
}
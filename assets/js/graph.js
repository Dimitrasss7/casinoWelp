// graph.js — обновлённая версия (устойчивая для iOS / Telegram WebApp)
// Изменения:
// - Плавное падение ракеты из её текущей позиции при краше.
// - График рисуется как изогнутая кривая по growthFunc от 0..currentTime, с заливкой под кривой.
// - После падения все стили ракеты возвращаются в исходное состояние.

function style(theme, width) {
    function combineTheme(obj) {
        if (typeof obj[theme] === "string") {
            return obj[theme];
        } else {
            return Object.assign({}, obj.base, obj[theme]);
        }
    }

    function combineState(obj) {
        var states = {
            playing: [],
            cashed: [],
            lost: [],
            starting: [],
            startingBetting: ["starting", "playing"],
            progress: [],
            progressPlaying: ["progress", "playing"],
            progressCashed: ["progress", "cashed"],
            ended: [],
            endedCashed: ["ended", "cashed"],
            connecting: []
        };
        var ret = {};
        Object.keys(states).forEach(function (state) {
            var sups = states[state];
            var res = Object.assign({}, obj.base || {});
            sups.forEach(function (sup) {
                Object.assign(res, obj[sup] || {});
            });
            Object.assign(res, obj[state]);
            ret[state] = res;
        });
        return ret;
    }

    function fontSizeNum(times) {
        return times * width / 100;
    }

    function fontSizePx(times) {
        var fontSize = fontSizeNum(times);
        return fontSize.toFixed(2) + "px";
    }

    var strokeStyle = combineTheme({
        white: "Black",
        black: "#b0b3c1"
    });
    var fillStyle = combineTheme({
        white: "black",
        black: "#b0b3c1"
    });

    return {
        fontSizeNum: fontSizeNum,
        fontSizePx: fontSizePx,
        axis: {
            lineWidth: 1,
            font: "10px Monospace, Arial, sans-serif",
            textAlign: "center",
            strokeStyle: "white",
            fillStyle: fillStyle
        },
        data: combineState({
            base: {
                textAlign: "center",
                textBaseline: "middle"
            },
            starting: {
                font: fontSizePx(8) + " Monospace, Arial, sans-serif",
                fillStyle: "#00d97e"
            },
            progress: {
                font: fontSizePx(14) + " Monospace, Arial, sans-serif",
                fillStyle: "#00d97e"
            },
            ended: {
                font: fontSizePx(12) + " Monospace, Arial, sans-serif",
                fillStyle: "#ff0000",
                textAlign: "center",
                textBaseline: "middle"
            },
            connecting: {
                font: fontSizePx(8) + " Monospace, Arial, sans-serif",
                fillStyle: "#00d97e"
            }
        }),
        graph: combineState({
            base: {
                strokeStyle: "#00d97e",
                lineWidth: 2
            },
            progress: {
                strokeStyle: "#00d97e",
                lineWidth: 2
            },
            ended: {
                strokeStyle: "#00d97e",
                lineWidth: 2
            }
        })
    };
}

var XTICK_LABEL_OFFSET = 20;
var XTICK_MARK_LENGTH = -4;
var YTICK_LABEL_OFFSET = 11;
var YTICK_MARK_LENGTH = -4;

function getEmHeight(font) {
    var sp = document.createElement("span");
    sp.style.font = font;
    sp.style.display = "inline";
    sp.style.visibility = "hidden";
    sp.textContent = "Hello world!";
    document.body.appendChild(sp);
    var emHeight = sp.offsetHeight;
    document.body.removeChild(sp);
    return emHeight || 12;
}

function tickSeparation(s) {
    if (!Number.isFinite(s)) {
        throw new Error("Is not a number: ", s);
    }
    var r = 1;
    while (true) {
        if (r > s) return r;
        r *= 2;
        if (r > s) return r;
        r *= 5;
    }
}

function Graph() {
    this.canvas = null;
    this.ctx = null;
    this.animRequest = null;
    this.renderBound = this.render.bind(this);
    this.canvasWidth = 0;
    this.canvasHeight = 0;

    // Ракета
    this.rocketElement = null;
    this.rocketVisible = false;
    this.lastGameState = null;
    this.crashAnimating = false;

    // дефолтные transition/transform для восстановления
    this._rocketDefaultTransition = 'transform 0.25s ease-out, left 0.35s ease-in, top 0.6s ease-in';
    this._rocketDefaultTransform = 'rotate(45deg)';
}

Graph.prototype.startRendering = function (containerOrCanvas, config) {
    var el = (typeof containerOrCanvas === 'string') ? document.querySelector(containerOrCanvas) : containerOrCanvas;
    if (!el) {
        return console.error("Graph.startRendering: element not found");
    }

    var canvasEl = null;
    if (el.tagName && el.tagName.toLowerCase() === 'canvas') {
        canvasEl = el;
    } else {
        canvasEl = el.querySelector('canvas');
        if (!canvasEl) {
            canvasEl = document.createElement('canvas');
            canvasEl.style.display = 'block';
            canvasEl.style.width = (config && config.width ? config.width + "px" : '100%');
            canvasEl.style.height = (config && config.height ? config.height + "px" : '250px');
            el.appendChild(canvasEl);
        }
    }

    if (!canvasEl.getContext) {
        return console.error("Graph.startRendering: no canvas.getContext");
    }
    var ctx = canvasEl.getContext('2d');
    if (!ctx) {
        console.warn("Graph.startRendering: getContext returned null; retrying once");
        var that = this;
        window.requestAnimationFrame(function () {
            var ctx2 = canvasEl.getContext && canvasEl.getContext('2d');
            if (!ctx2) {
                console.error("Graph.startRendering: cannot obtain 2d context");
                return;
            }
            that._initCanvas(canvasEl, ctx2, config);
        });
        return;
    }

    this._initCanvas(canvasEl, ctx, config);
};

Graph.prototype._initCanvas = function (canvasEl, ctx, config) {
    this.ctx = ctx;
    this.canvas = canvasEl;

    var rect = canvasEl.getBoundingClientRect();
    if (!config) config = {};
    if (!config.width || config.width <= 0) {
        config.width = Math.max(Math.floor(rect.width || (canvasEl.parentElement && canvasEl.parentElement.clientWidth) || window.innerWidth), 100);
    }
    if (!config.height || config.height <= 0) {
        config.height = config.height || Math.max(Math.floor(rect.height || 250), 150);
    }

    this.configPlotSettings(config, true);

    // Создаём элемент ракеты (если нет)
    this.rocketElement = document.getElementById('rocket');
    if (!this.rocketElement && canvasEl.parentElement) {
        // убедимся, что контейнер позиционируемый
        try {
            var parent = canvasEl.parentElement;
            var ps = window.getComputedStyle(parent).position;
            if (ps === 'static') parent.style.position = 'relative';
        } catch (e) {}

        this.rocketElement = document.createElement('div');
        this.rocketElement.id = 'rocket';
        this.rocketElement.className = 'rocket-class';
        this.rocketElement.innerHTML = '🚀';
        this.rocketElement.style.position = 'absolute';
        this.rocketElement.style.display = 'none';
        this.rocketElement.style.transition = this._rocketDefaultTransition;
        this.rocketElement.style.transform = this._rocketDefaultTransform;
        this.rocketElement.style.zIndex = '1000';
        this.rocketElement.style.pointerEvents = 'none';
        canvasEl.parentElement.appendChild(this.rocketElement);
    }

    this.animRequest = window.requestAnimationFrame(this.renderBound);
};

Graph.prototype.playCrashFall = function () {
    if (!this.rocketElement || !this.canvas || this.crashAnimating) return;
    this.crashAnimating = true;

    var rocketWidth = this.rocketElement.offsetWidth || 24;
    var rocketHeight = this.rocketElement.offsetHeight || 24;
    var maxY = this.canvasHeight - rocketHeight;

    // показываем, если скрыта
    this.rocketElement.style.display = 'block';

    // вычисляем текущую позицию ракеты относительно контейнера
    var container = this.canvas.parentElement;
    var containerRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
    var rocketRect = this.rocketElement.getBoundingClientRect();

    var currentLeft = 0;
    var currentTop = 0;

    if (rocketRect && typeof rocketRect.left === 'number') {
        currentLeft = rocketRect.left - containerRect.left;
        currentTop = rocketRect.top - containerRect.top;
    } else {
        // fallback: по графику
        var currentTime = getElapsedTimeWithLag(Engine) || 0;
        var currentPayout = 100 * calcGamePayout(currentTime);
        var graphX = this.xStart + this.trX(currentTime);
        var graphY = (this.canvasHeight - this.yStart) + this.trY(currentPayout);
        currentLeft = Math.max(0, Math.min(this.canvasWidth - rocketWidth, graphX - rocketWidth / 2));
        currentTop = Math.max(0, Math.min(this.canvasHeight - rocketHeight, graphY - rocketHeight / 2));
    }

    // Обрезаем в границы
    currentLeft = Math.max(0, Math.min(this.canvasWidth - rocketWidth, Math.round(currentLeft)));
    currentTop = Math.max(0, Math.min(this.canvasHeight - rocketHeight, Math.round(currentTop)));

    // Лочим стартовую позицию без перехода
    var prevTransition = this.rocketElement.style.transition || '';
    this.rocketElement.style.transition = 'none';
    this.rocketElement.style.left = currentLeft + 'px';
    this.rocketElement.style.top = currentTop + 'px';
    // резкий разворот
    this.rocketElement.style.transform = 'rotate(180deg)';
    // форсируем перерисовку
    void this.rocketElement.offsetHeight;

    // Улучшенная анимация падения с более плавными переходами
    this.rocketElement.style.transition = 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94), top 0.8s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.2s ease-out';
    // старт падения
    requestAnimationFrame(() => {
        this.rocketElement.style.top = Math.round(maxY) + 'px';
        // Добавляем эффект затухания при падении
        setTimeout(() => {
            this.rocketElement.style.opacity = '0.3';
        }, 400);
        
        // Звук падения ракеты
        this.playSound('rocket_crash');
    });

    // После завершения падения — скрыть и вернуть стили дефолту
    setTimeout(() => {
        try {
            this.rocketElement.style.display = 'none';
            this.rocketVisible = false;
            this.crashAnimating = false;

            // сброс стилей в исходное состояние
            this.rocketElement.style.transition = this._rocketDefaultTransition;
            this.rocketElement.style.transform = this._rocketDefaultTransform;
            // не принудительно менять left/top — updateRocketPosition установит актуальную позицию, когда следующий раунд стартует
        } catch (e) {
            // безопасный игнор
            this.crashAnimating = false;
            this.rocketVisible = false;
        }
    }, 700);
};

Graph.prototype.updateRocketPosition = function () {
    if (!this.rocketElement || !this.canvas) return;

    var currentTime = getElapsedTimeWithLag(Engine) || 0;
    var currentPayout = 100 * calcGamePayout(currentTime);

    var graphX = this.xStart + this.trX(currentTime);
    var graphY = (this.canvasHeight - this.yStart) + this.trY(currentPayout);

    var rocketWidth = this.rocketElement.offsetWidth || 24;
    var rocketHeight = this.rocketElement.offsetHeight || 24;

    var maxX = this.canvasWidth - rocketWidth;
    var maxY = this.canvasHeight - rocketHeight;
    var minX = 0;
    var minY = 0;

    var finalX = Math.max(minX, Math.min(maxX, graphX - rocketWidth / 2));
    var finalY = Math.max(minY, Math.min(maxY, graphY - rocketHeight / 2));

    // Если из IN_PROGRESS -> ENDED: запустить падалку (и не перезаписывать позицию)
    if (this.lastGameState === "IN_PROGRESS" && Engine.gameState === "ENDED") {
        this.lastGameState = Engine.gameState;
        this.playCrashFall();
        return;
    }

    this.lastGameState = Engine.gameState;

    // Если уже анимируем падение — не вмешиваемся
    if (this.crashAnimating) return;

    if (Engine.gameState === "IN_PROGRESS") {
        // Плавное движение ракеты с улучшенными переходами
        this.rocketElement.style.transition = 'transform 0.2s cubic-bezier(0.4,0,0.2,1), left 0.1s linear, top 0.1s linear';
        
        // Динамический угол поворота в зависимости от скорости роста
        var currentTime = getElapsedTimeWithLag(Engine) || 0;
        var speed = currentTime > 0 ? (100 * calcGamePayout(currentTime)) / currentTime : 0;
        var rotationAngle = Math.min(45 + (speed * 0.1), 60); // Максимум 60 градусов
        
        this.rocketElement.style.transform = `rotate(${rotationAngle}deg)`;
        this.rocketElement.style.left = finalX + 'px';
        this.rocketElement.style.top = finalY + 'px';
        
        if (!this.rocketVisible) {
            this.rocketElement.style.display = 'block';
            this.rocketElement.style.opacity = '1';
            this.rocketVisible = true;
            
            // Звук запуска ракеты
            this.playSound('rocket_launch');
        }
    } else if (Engine.gameState === "STARTING" || Engine.gameState === "CONNECTING") {
        if (this.rocketVisible) {
            this.rocketElement.style.display = 'none';
            this.rocketVisible = false;
        }
    }
};

Graph.prototype.playSound = function (soundName) {
    // Проверяем, включены ли звуки
    if (localStorage.getItem('sounds') !== 'true') return;
    
    try {
        const soundMap = {
            'rocket_launch': 'assets/sounds/win.mp3',
            'rocket_crash': 'assets/sounds/pop.mp3'
        };
        
        const soundFile = soundMap[soundName];
        if (!soundFile) return;
        
        const audio = new Audio(soundFile);
        audio.volume = 0.3; // 30% громкости
        audio.play().catch(err => console.log('Sound play failed:', err));
    } catch (e) {
        console.log('Sound error:', e);
    }
};

Graph.prototype.stopRendering = function () {
    if (this.animRequest) {
        window.cancelAnimationFrame(this.animRequest);
        this.animRequest = null;
    }
    this.canvas = this.ctx = null;
};

Graph.prototype.configPlotSettings = function (config, forceUpdate) {
    var devicePixelRatio = window.devicePixelRatio || 1;
    var ratio = devicePixelRatio;

    let rect = this.canvas.getBoundingClientRect();
    let width = config.width || rect.width || this.canvas.clientWidth || 300;
    let height = config.height || rect.height || this.canvas.clientHeight || 150;

    if (this.canvasWidth !== width || this.canvasHeight !== height || forceUpdate) {
        this.canvasWidth = width;
        this.canvasHeight = height;

        this.canvas.style.width = width + "px";
        this.canvas.style.height = height + "px";

        this.canvas.width = Math.round(width * ratio);
        this.canvas.height = Math.round(height * ratio);
    }

    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    this.style = style(config.currentTheme, this.canvasWidth);
    this.ctx.font = this.style.axis.font;

    this.xMinTickSeparation = 2 * this.ctx.measureText("10000").width;
    this.yMinTickSeparation = (getEmHeight(this.style.axis.font) || 12) * (config.controlsSize === "small" ? 1.75 : 4);
    this.xStart = 0;
    this.yStart = 0;
    this.plotWidth = Math.max(this.canvasWidth - this.xStart, 10);
    this.plotHeight = Math.max(this.canvasHeight - this.yStart, 10);
    this.XTimeMinValue = 10000;
    this.YPayoutMinValue = 200;
};

Graph.prototype.calculatePlotValues = function () {
    this.currentTime = getElapsedTimeWithLag(Engine) || 0;
    this.currentGrowth = 100 * growthFunc(this.currentTime);
    this.currentPayout = 100 * calcGamePayout(this.currentTime);

    this.XTimeBeg = 0;
    this.XTimeEnd = Math.max(10000, this.currentTime + 1000);
    this.YPayoutBeg = 100;
    this.YPayoutEnd = Math.max(200, this.currentPayout * 1.2);

    var xRange = (this.XTimeEnd - this.XTimeBeg);
    var yRange = (this.YPayoutEnd - this.YPayoutBeg);
    if (!xRange || !Number.isFinite(xRange)) xRange = 1;
    if (!yRange || !Number.isFinite(yRange)) yRange = 1;

    this.XScale = this.plotWidth / xRange;
    this.YScale = this.plotHeight / yRange;

    Engine.graphPayout = this.currentPayout;
};

Graph.prototype.trX = function (t) {
    if (!Number.isFinite(this.XScale)) return 0;
    return this.XScale * (t - this.XTimeBeg);
};

Graph.prototype.trY = function (p) {
    if (!Number.isFinite(this.YScale)) return 0;
    return -(this.YScale * (p - this.YPayoutBeg));
};

// graph.js — обновлённая версия (устойчивая для iOS / Telegram WebApp)
// Изменения:
// 1) При краше ракета резко поворачивается на 180° и плавно падает вниз с текущей позиции.
//    Взрыв отключён.
// 2) График рисуется как изогнутая кривая по growthFunc от 0..currentTime, с заливкой под кривой.
// 3) После падения ракета возвращает все стили в исходное состояние, чтобы при новом раунде нормально следовать за графиком.
// 4) Текст коэффициента всегда поверх ракеты.

/* --- начало файла, всё как в предыдущей версии --- */

Graph.prototype.render = function() {
    try {
        this.calculatePlotValues();
        this.clean();
        this.ctx.save();
        this.ctx.translate(this.xStart, this.canvasHeight - this.yStart);
        this.drawAxes();
        this.drawGraph();
        this.ctx.restore();
        this.updateRocketPosition();
        // рисуем текст ПОСЛЕ ракеты, чтобы он всегда был поверх
        this.drawGameData();
    } catch (err) {
        console.error("Graph.render error:", err);
    }
    this.animRequest = window.requestAnimationFrame(this.renderBound);
};

Graph.prototype.clean = function() {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
};

Graph.prototype.drawGraph = function() {
    var style = this.style.graph;
    var ctx = this.ctx;

    if (Engine && Engine.gameState == "IN_PROGRESS") {
        Object.assign(ctx, style.progress);
    } else {
        Object.assign(ctx, style.ended);
    }

    if (!Number.isFinite(this.XScale) || !Number.isFinite(this.YScale)) return;

    var startX = this.trX(0);
    var baseY = this.trY(100);
    var endTime = this.currentTime;

    var samples = Math.max(2, Math.min(220, Math.ceil(this.plotWidth / 3)));
    var step = (endTime > 0) ? (endTime / (samples - 1)) : 0;

    var points = [];
    for (var i = 0; i < samples; i++) {
        var t = i * step;
        if (i === samples - 1) t = endTime;
        var payout = 100 * growthFunc(t);
        var x = this.trX(t);
        var y = this.trY(payout);
        points.push({ x: x, y: y });
    }

    ctx.beginPath();
    if (points.length > 0) {
        ctx.moveTo(points[0].x, points[0].y);
        for (var j = 1; j < points.length; j++) {
            ctx.lineTo(points[j].x, points[j].y);
        }
        var last = points[points.length - 1];
        ctx.lineTo(last.x, baseY);
        ctx.lineTo(startX, baseY);
        ctx.closePath();

        var topY = Math.min.apply(null, points.map(p => p.y));
        var gradient = ctx.createLinearGradient(0, topY, 0, baseY);
        gradient.addColorStop(0, "rgba(0, 217, 126, 0.4)");
        gradient.addColorStop(1, "rgba(0, 217, 126, 0)");
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (var k = 1; k < points.length; k++) {
            ctx.lineTo(points[k].x, points[k].y);
        }
        ctx.stroke();
    }
};

Graph.prototype.drawAxes = function() {
    // Оси отключены
};

Graph.prototype.drawGameData = function() {
    var style = this.style.data;
    var ctx = this.ctx;

    ctx.save();
    ctx.globalCompositeOperation = "source-over"; // гарантируем, что текст сверху всего

    switch (Engine.gameState) {
        case "STARTING":
            Object.assign(ctx, style.starting);
            ctx.fillText("Запуск через " + Engine.startingTime + "с", this.canvasWidth / 2, this.canvasHeight / 2);
            break;
        case "IN_PROGRESS":
            Object.assign(ctx, style.progress);
            // Используем текущий множитель из Engine
            var currentMultiplier = Engine.graphPayout || calculateCurrentMultiplier(getElapsedTimeWithLag(Engine));
            ctx.fillText(formatDecimals(currentMultiplier, 2) + "x", this.canvasWidth / 2, this.canvasHeight / 2);
            break;
        case "ENDED":
            Object.assign(ctx, style.ended);
            // Используем точное значение crashAt с сервера
            var finalMultiplier = Engine.crashAt || Engine.gameCrash / 100 || 0;
            ctx.fillText("Улетел " + formatDecimals(finalMultiplier, 2) + "x", this.canvasWidth / 2, this.canvasHeight / 2);
            
            // --- Логика падения ракеты ---
            if (this.rocketElement && !this.crashAnimating) {
                this.crashAnimating = true;

                var rocketHeight = this.rocketElement.offsetHeight || 24;
                var maxY = this.canvasHeight - rocketHeight;

                var container = this.canvas.parentElement;
                var containerRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
                var rocketRect = this.rocketElement.getBoundingClientRect();

                var currentLeft = rocketRect.left - containerRect.left;
                var currentTop = rocketRect.top - containerRect.top;

                this.rocketElement.style.transition = "none";
                this.rocketElement.style.left = currentLeft + "px";
                this.rocketElement.style.top = currentTop + "px";
                this.rocketElement.style.transform = "rotate(180deg)";
                void this.rocketElement.offsetHeight;

                this.rocketElement.style.transition = "transform 0.18s ease-out, top 0.6s cubic-bezier(0.22,0.61,0.36,1)";
                this.rocketElement.style.top = maxY + "px";

                setTimeout(() => {
                    this.rocketElement.style.display = "none";
                    this.rocketVisible = false;
                    this.crashAnimating = false;
                    // --- Сброс в исходное состояние ---
                    this.rocketElement.style.transition = "transform 0.25s ease-out, left 0.35s ease-in, top 0.6s ease-in";
                    this.rocketElement.style.transform = "rotate(45deg)";
                }, 650);
            }
            break;
        case "CONNECTING":
            Object.assign(ctx, style.connecting);
            ctx.fillText("Инициализация...", this.canvasWidth / 2, this.canvasHeight / 2);
            break;
    }

    ctx.restore();

    try {
        if (Engine.gameState === "IN_PROGRESS") {
            $('.infoSelectedGame[data-page="crash"] #statusInfoGame').text('Up ' + formatDecimals(Engine.graphPayout / 100, 2) + 'x');
        }
    } catch (e) {}
};

// --- Вспомогательные функции ---

function str2int(s) {
    s = s.replace(/,/g, "");
    s = s.toLowerCase();
    var i = parseFloat(s);
    if (isNaN(i)) {
        return 0
    } else {
        if (s.charAt(s.length - 1) == "k") {
            i *= 1000
        } else if (s.charAt(s.length - 1) == "m") {
            i *= 1000000
        } else if (s.charAt(s.length - 1) == "b") {
            i *= 1000000000
        }
    }
    return i
}

function calcGamePayout(ms) {
    if (ms === 0) return 1;
    var gamePayout = Math.floor(100 * growthFunc(ms)) / 100;
    return gamePayout;
}

function growthFunc(ms) {
    if (ms === 0) return 1;
    var r = 0.00012;
    return Math.pow(Math.E, r * ms);
}

function formatDecimals(n, decimals) {
    if (typeof decimals === "undefined") {
        if (n % 100 === 0) {
            decimals = 0
        } else {
            decimals = 2
        }
    }
    return n.toFixed(decimals).toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,")
}

function getElapsedTimeWithLag(Engine) {
    if (!Engine) return 0;
    if (Engine.gameState == "IN_PROGRESS") {
        var elapsed = (Engine.elapsed || 0) + (new Date().getTime() - (Engine.startTime || new Date().getTime()));
        Engine.crashTime = elapsed;
        return elapsed;
    } else if (Engine.gameState == "ENDED") {
        return Engine.crashTime || 0;
    } else {
        return 0
    }
}

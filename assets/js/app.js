var URL_SERVER = 'https://' + document.domain + ':3000';
var logged_in = false;
let tower_mines = null;
var mines_am = 2;
const coefList = document.getElementById('coefList');
const mineRange = document.getElementById('mineRange');
let currentRollData = null;
var USER_ID;
const tileSound = new Audio('assets/sounds/tile_open.mp3');

(function () {
  // ====== STATE ======
  let lockedScale = null;             // Зафиксированный масштаб
  let lockedDims = null;              // Исходные размеры первой активной страницы {w,h}
  const useZoomProp = ('zoom' in document.body.style);

  // ====== UTILS ======
  function getViewportSize() {
    const vv = window.visualViewport;
    return vv ? { w: vv.width, h: vv.height } : { w: window.innerWidth, h: window.innerHeight };
  }

  function resetScale() {
    document.body.style.zoom = '';
    document.body.style.transform = '';
    document.body.style.transformOrigin = '';
    document.body.style.height = '';
    document.documentElement.style.height = '';
  }

  function getActivePage() {
    return document.querySelector(".main-content.active") || document.querySelector(".main-content");
  }

  function computeScaleOnce() {
    // Вычисляем масштаб только если он ещё не зафиксирован
    if (lockedScale != null && lockedDims != null) return;

    const vp = getViewportSize();
    const page = getActivePage();
    if (!page) return;

    // ВАЖНО: сначала обнулим масштаб, чтобы измерить «натуральные» размеры
    resetScale();

    const naturalH = page.scrollHeight;
    const naturalW = page.scrollWidth;

    const scaleH = vp.h / naturalH;
    const scaleW = vp.w / naturalW;

    let scale = Math.min(scaleH, scaleW);
    scale = Math.min(scale, 1); // никогда не увеличиваем >1

    // Небольшой гистерезис, чтобы не «дрожало» из-за округлений
    if (scale >= 0.999) scale = 1;

    lockedScale = scale;
    lockedDims  = { w: naturalW, h: naturalH };
  }

  function applyScale(scale) {
    if (scale == null) return;

    if (scale === 1) {
      resetScale();
    } else {
      if (useZoomProp) {
        // Чуть-чуть уменьшим, если нужно, но без -0.1 «на глаз» — используем точное значение
        document.body.style.zoom = String(scale) - 0.05;
      } else {
        // Фолбэк: масштабируем ВСЁ тело, а не конкретную страницу
        document.body.style.transform = 'scale(' + scale + ')';
        document.body.style.transformOrigin = 'top left';
      }
      // Фиксируем высоту документа по ИСХОДНЫМ размерам первой страницы,
      // чтобы при смене страниц высота не прыгала
      const scaledHeight = Math.round(lockedDims.h * scale) + 100;
      document.body.style.height = scaledHeight + 'px';
      document.documentElement.style.height = scaledHeight + 'px';
    }
  }

  function renderCrashGraph() {
    const container = document.querySelector(".crash-game-graph");
    const canvas = document.getElementById("crash-graph");
    if (!container || !canvas || typeof Graph === "undefined") return;

    canvas.innerHTML = "";

    (new Graph).startRendering(canvas, {
      controlsSize: "small",
      currentTheme: "black",
      width: 400,
      height: 250
    });

    canvas.style.display = "block";
    canvas.style.margin = "0 auto";
  }

  // ====== PUBLIC FLOW ======
  function fitAllToScreenLocked() {
    // 1) Один раз вычисляем масштаб
    computeScaleOnce();
    // 2) Каждый раз только ПРИМЕНЯЕМ зафиксированный масштаб (без пересчёта)
    applyScale(lockedScale);
    // 3) Можно безопасно перерисовать график
    renderCrashGraph();
  }

  // Дебаунс (оставим, но он теперь не пересчитывает масштаб — только пере-применяет зафиксированный)
  const rerun = (function (fn, wait) {
    let t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, wait);
    };
  })(fitAllToScreenLocked, 100);

  // ====== HOOKS ======
  // Важно: эти события больше НЕ пересчитывают масштаб, а лишь повторно применяют зафиксированный
  window.addEventListener('resize', rerun, { passive: true });
  window.addEventListener('orientationchange', rerun, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', rerun, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fitAllToScreenLocked);
  } else {
    fitAllToScreenLocked();
  }
  window.addEventListener('load', rerun, { passive: true });

  // ====== PUBLIC API ======
  // Применить зафиксированный масштаб ещё раз (без пересчёта)
  window.applyLockedScale = fitAllToScreenLocked;

  // Сбросить и разрешить пересчитать при следующем вызове fitAllToScreenLocked()
  window.resetViewportScale = function () {
    lockedScale = null;
    lockedDims = null;
    resetScale();
    fitAllToScreenLocked();
  };

  // Backward-compatible алиасы
  window.__fitAllToScreen = fitAllToScreenLocked;
  window.renderCrashGraph = renderCrashGraph;
})();

function editBombsTower(e){
	resetAllCells();
	var value_mines = e;
	tower_mines = e;
	if(value_mines == 1){
	var coeff_1 = (1/(0.8*1*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.8*0.8*0.8))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.8*0.8))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.8*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}
	
	if(value_mines == 2){
	var coeff_1 = (1/(0.6*1*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.6*0.6*0.6))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.6*0.6))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.6*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}	
	
	if(value_mines == 3){
	var coeff_1 = (1/(0.4*1*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.4*0.4*0.4))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.4*0.4))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.4*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}

	if(value_mines == 4){
	var coeff_1 = (1/(0.2*1*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.2*0.2*0.2))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.2*0.2))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.2*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");	
	}	
	
	setTimeout(function(){
		buildTowerCoefs();
	}, 20);

	
	
}

function autoCenterTower(){
  const root = document.querySelector('.tower-all');
  if (!root) return;

  // читаем текущие css-переменные
  const css = getComputedStyle(root);
  let cell   = parseFloat(css.getPropertyValue('--cell'))   || 68;
  const gap  = parseFloat(css.getPropertyValue('--gap'))    || 8;
  const colGap = parseFloat(css.getPropertyValue('--colGap')) || 16;

  // 1) замеряем самый широкий коэффициент (включая бордеры)
  let coefW = 0;
  document.querySelectorAll('.tower-coef-item').forEach(el=>{
    // на время замера убираем фиксы ширины, если вдруг есть
    const prev = el.style.width;
    el.style.width = 'auto';
    const w = Math.ceil(el.getBoundingClientRect().width);
    if (w > coefW) coefW = w;
    el.style.width = prev;
  });
  if (!coefW) coefW = 100; // запас на случай пустой колонки
  if(coefW < 84) coefW = 84;

  // выставляем вычисленную ширину столбца
  root.style.setProperty('--coefW', coefW + 'px');

  // 2) если вся конструкция не влезает в вьюпорт — уменьшаем размер клетки
  const viewport = Math.min(document.documentElement.clientWidth, window.innerWidth);
  const minSidePadding = 32; // минимальные поля слева/справа
  const maxAllowed = viewport - minSidePadding;

  // «желаемая» ширина с текущими параметрами
  let desired = coefW + colGap + (5 * cell) + (4 * gap);

  if (desired > maxAllowed) {
    const newCell = Math.floor((maxAllowed - coefW - colGap - 4*gap) / 5);
    // ограничим адекватный минимум клетки
    cell = Math.max(44, newCell);
    root.style.setProperty('--cell', cell + 'px');
    desired = coefW + colGap + (5 * cell) + (4 * gap);
  }

  // 3) задаём одинаковую ширину каркасу и контролам
  document.querySelectorAll('.tower-wrap, .tower-controls').forEach(el=>{
    el.style.width = desired + 'px';
    el.style.marginLeft = 'auto';
    el.style.marginRight = 'auto';
  });
}
// вызывать после построения/обновления колонki коэфов
window.addEventListener('load', autoCenterTower);
window.addEventListener('resize', autoCenterTower);


(function($){
  function wrap(el){
    if(el.querySelector('.fit-inner')) return el.querySelector('.fit-inner');
    const inner = document.createElement('span');
    inner.className = 'fit-inner';
    while(el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);
    return inner;
  }

  function contentBox(el, reserveLeft=0, reserveRight=0){
    const cs = getComputedStyle(el);
    const padX = parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+reserveLeft+reserveRight;
    const padY = parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
    const w = Math.max(1, el.clientWidth - padX);
    const hRaw = el.clientHeight - padY;
    const h = (cs.height === 'auto' || hRaw <= 0) ? Infinity : Math.max(1, hRaw);
    return {w,h,cs};
  }

  function fit(el, opts){
    const inner = wrap(el);
    const {w:maxW, h:maxH} = contentBox(el, opts.reserveLeft, opts.reserveRight);
    if (maxW <= 1) { requestAnimationFrame(()=>fit(el,opts)); return; }

    // База: крупный читаемый размер (а дальше масштабируем)
    inner.style.fontSize = (opts.baseFont || 40) + 'px';
    inner.style.whiteSpace = opts.multiline ? 'normal' : 'nowrap';
    inner.style.transform = 'scale(1)';

    // измеряем реальные габариты текста на базе
    const r = inner.getBoundingClientRect();
    const cW = Math.max(1, r.width);
    const cH = Math.max(1, r.height);

    const ratioW = maxW / cW;
    const ratioH = isFinite(maxH) ? (maxH / cH) : ratioW; // если высота авто — подгоняем только по ширине
    let scale = Math.min(ratioW, ratioH);

    // Разрешаем как уменьшение, так и увеличение (до лимита)
    const maxScale = opts.maxScale || 3;    // можно сделать крупнее, если есть место
    const minScale = opts.minScale || 0.2;  // безопасная нижняя граница
    scale = Math.max(minScale, Math.min(maxScale, scale));

    inner.style.transform = 'scale(' + scale + ')';
  }

  function observe(el, opts){
    const run = ()=>fit(el, opts);
    run();

    new MutationObserver(run).observe(el, {childList:true, characterData:true, subtree:true});
    if('ResizeObserver' in window) new ResizeObserver(run).observe(el);
    else window.addEventListener('resize', run);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run).catch(()=>{});
    $(el).data('fitRun', run);
  }

  $.fn.fitTowerBtn = function(options){
    const opts = Object.assign({
      baseFont: 40,     // базовый крупный размер (повышай, если хочешь ещё жирнее)
      maxScale: 1.5,      // можно растягивать текст, когда места много
      minScale: 0.2,
      multiline: false, // true — если допускаешь перенос
      reserveLeft: 0,
      reserveRight: 0   // поставь ~36, если справа иконка/стрелка
    }, options||{});
    return this.each(function(){ observe(this, opts); });
  };

  // Авто-инициализация всех текущих кнопок/плиток
  $(function(){
    $('.towerbtn').fitTowerBtn({ baseFont: 40, maxScale: 1.5, multiline:false, reserveRight: 0 });
  });

  // Подхватываем динамически добавленные .towerbtn
  const mo = new MutationObserver(muts=>{
    muts.forEach(m=>{
      m.addedNodes && $(m.addedNodes).each(function(){
        if(this.nodeType!==1) return;
        const $n = $(this);
        if($n.is('.towerbtn')) $n.fitTowerBtn({ baseFont:40, maxScale:1.5 });
        $n.find('.towerbtn').fitTowerBtn({ baseFont:40, maxScale:1.5 });
      });
    });
  });
  mo.observe(document.body, {childList:true, subtree:true});

  // Ручной триггер, если нужно
  window.fitTowerButtons = function(){
    $('.towerbtn').each(function(){
      const run = $(this).data('fitRun');
      if(run) run();
    });
  };
})(jQuery);

function createTower(){
   send({"type": "towerCreate", "bet": $("#betTower").val(), "mines": Number(tower_mines)})
   console.log("mines: " + tower_mines);
}

function cashoutTower(){
   send({"type": "towerCashout"})
}

$(".towerbtn").click(function(){
	var tile = $(this).attr("tile_id");
    send({
        type: "playTower",
		tile: tile
    })	
});

function loadTower() {
    send({
        type: "loadTower",
    })
}
	

$(document).ready(function() {
  // Применяем стили к неактивным страницам сразу при загрузке
  $(".main-content").not(".active").css({
    width: "0",
    height: "0",
    opacity: "0",
    visibility: "hidden",
    overflow: "hidden",
    pointerEvents: "none"
  });

  // Для активной страницы можно сбросить inline стили (если есть)
  $(".main-content.active").css({
    width: "",
    height: "",
    opacity: "1",
    visibility: "visible",
    overflow: "",
    pointerEvents: "auto"
  });
  
	var coeff_1 = (1/(0.8*1*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.8*0.8*0.8))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.8*0.8))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.8*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");  
	
});



// функция для воспроизведения
function playTileSound() {
  if (localStorage.getItem('sounds') === 'true') {
    tileSound.currentTime = 0; // сбросить воспроизведение с начала
    tileSound.volume = 0.5;    // 50% громкости
    tileSound.play().catch(err => console.error("Ошибка воспроизведения:", err));
  }
}

    $(".joinCrash").on("click", function() {
        var e = $("#betCrash").val(),
            t = $("#crashAuto").val(),
            a = $(".joinCrash").attr("data-todo");
        send({
            type: "crbet",
            amount: e,
            autoCash: t,
            mtype: a
        })
    })

$(document).ready(function() {
	
    $('#promo').on('input', function() {
        var value = $(this).val().trim(); // получаем текст и убираем пробелы
        if (value === '') {
            $('.g-recaptcha').hide(); // скрыть капчу
        } else {
            $('.g-recaptcha').show(); // показать капчу
        }
    });

    // Инициалально проверяем поле при загрузке страницы
    if ($('#promo').val().trim() === '') {
        $('.g-recaptcha').hide();
    }
});



(() => {
	
        (new Graph).startRendering(document.getElementById("crash-graph"), {
            controlsSize: "small",
            currentTheme: "black",
            width: $(".crash-game-graph").width(),
            height: 250
        })		

})();



;(() => {
  'use strict';

  // селекторы
  const WHEEL_ROOT_SEL = '.x50-wheel';
  const ARROW_SEL      = '.fa-caret-up';

  const root  = document.querySelector(WHEEL_ROOT_SEL);
  const arrow = document.querySelector(ARROW_SEL);
  if (!root || !arrow) return;

  // кто реально крутится
  function pickSpinEl(el) {
    const img = el.tagName.toLowerCase() === 'img' ? el : el.querySelector('img');
    const tImg  = img && getComputedStyle(img).transform;
    const tRoot =        getComputedStyle(el).transform;
    return (img && tImg && tImg !== 'none') ? img : ((tRoot && tRoot !== 'none') ? el : (img || el));
  }
  const spinEl = pickSpinEl(root);
  const imgEl  = spinEl.tagName.toLowerCase() === 'img' ? spinEl : root.querySelector('img');
  if (!imgEl) return;

  // палитра
  const REF = {
    gray:   [0x32,0x35,0x37],
    yellow: [0xDA,0x9A,0x00],
    red:    [0xD8,0x3C,0x33],
    green:  [0x50,0xB2,0x51],
  };
  const HEX = { gray:'#323537', yellow:'#DA9A00', red:'#D83C33', green:'#50B251' };

  // offscreen canvas
  const off = document.createElement('canvas');
  const ctx = off.getContext('2d', { willReadFrequently:true });

  // утилиты
  const norm = a => ((a%360)+360)%360;
  const rect = el => { const r=el.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}; };
  const tip  = el => { const r=el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top}; };
  function getRotationDeg(el) {
    const t = getComputedStyle(el).transform;
    if (!t || t === 'none') return 0;
    const m = new DOMMatrixReadOnly(t);
    let d = Math.atan2(m.b, m.a) * 180/Math.PI;
    return d < 0 ? d + 360 : d;
  }
  const rotVec = (x,y,rad)=>{ const c=Math.cos(rad),s=Math.sin(rad); return {x:x*c - y*s, y:x*s + y*c}; };
  const sat = (r,g,b) => {
    const M=Math.max(r,g,b), m=Math.min(r,g,b), sum=M+m;
    return M===m ? 0 : ((M-m)/(255 - Math.abs(sum-255)));
  };
  function nearestKey([r,g,b]) {
    let best='gray', bestD=Infinity;
    for (const [k,[R,G,B]] of Object.entries(REF)) {
      const d=(r-R)*(r-R)+(g-G)*(g-G)+(b-B)*(b-B);
      if (d<bestD){ bestD=d; best=k; }
    }
    return best;
  }

  function redrawOff() {
    off.width  = imgEl.naturalWidth  || imgEl.width  || 0;
    off.height = imgEl.naturalHeight || imgEl.height || 0;
    if (!off.width || !off.height) return false;
    ctx.clearRect(0,0,off.width,off.height);
    ctx.drawImage(imgEl, 0,0, off.width, off.height);
    return true;
  }

  // === автопоиск радиуса цветного кольца ===
  function findBestRingRadius() {
    const W=off.width, H=off.height, cx=W/2, cy=H/2;
    const Rmin = Math.min(W,H)*0.36;
    const Rmax = Math.min(W,H)*0.48;
    let bestR=null, bestScore=-1;
    for (let r=Rmin; r<=Rmax; r+=1.0) {
      let s=0, c=0;
      for (let a=0; a<360; a+=12) {
        const x=(cx+Math.cos(a*Math.PI/180)*r)|0;
        const y=(cy+Math.sin(a*Math.PI/180)*r)|0;
        const d=ctx.getImageData(x,y,1,1).data;
        s+=sat(d[0],d[1],d[2]); c++;
      }
      const score=s/c; if (score>bestScore) { bestScore=score; bestR=r; }
    }
    return bestR;
  }

  // === карта сегментов по кругу (рабочий подход) ===
  let SEG_EDGES=null, SEG_COLORS=null, R_RING=null;

  function buildSegmentMap() {
    const W=off.width, H=off.height, cx=W/2, cy=H/2;
    R_RING = findBestRingRadius();
    if (!R_RING) return false;

    const step = 0.5; // дискретизация 0.5°
    const N = Math.round(360/step);
    const raw = new Array(N);

    for (let i=0; i<N; i++) {
      const a = i*step * Math.PI/180;
      const x = (cx + Math.cos(a)*R_RING) | 0;
      const y = (cy + Math.sin(a)*R_RING) | 0;
      const d = ctx.getImageData(x,y,1,1).data;
      raw[i] = nearestKey([d[0],d[1],d[2]]);
    }

    // сглаживание медианой (окно 5)
    const colors = raw.slice();
    for (let i=0; i<N; i++) {
      const win = [ raw[(i-2+N)%N], raw[(i-1+N)%N], raw[i], raw[(i+1)%N], raw[(i+2)%N] ];
      win.sort();
      colors[i] = win[2];
    }

    // извлекаем границы
    const edges=[0], segColors=[colors[0]];
    for (let i=1; i<N; i++) {
      if (colors[i] !== colors[i-1]) {
        edges.push(i*step);
        segColors.push(colors[i]);
      }
    }

    // склейка мусорных коротких сегментов (<1.2°)
    const minSpan = 1.2;
    const edges2=[edges[0]], colors2=[segColors[0]];
    for (let i=1; i<edges.length; i++) {
      const prev = edges2[edges2.length-1];
      const span = norm(edges[i]-prev);
      if (span < minSpan) continue;
      edges2.push(edges[i]);
      colors2.push(segColors[i]);
    }

    SEG_EDGES  = edges2.map(norm);
    SEG_COLORS = colors2;
    return true;
  }

  // угол носика стрелки (в координатах исходной картинки)
  function pointerAngleOnImage() {
    const r = rect(spinEl), c = {x:r.x+r.w/2, y:r.y+r.h/2}, t = tip(arrow);
    const vx = t.x - c.x, vy = t.y - c.y;
    const v0 = rotVec(vx, vy, -getRotationDeg(spinEl)*Math.PI/180);
    return norm(Math.atan2(v0.y, v0.x) * 180/Math.PI);
  }

  // === ЖЁСТКИЕ ФИКСЫ ДЛЯ ЧЁРНОГО (только то, что просишь) ===
const FORCE_GRAY_WINDOWS_ROT = [
  { from: 147, to: 153 },
  { from: 254, to: 259 },
];
const WIN_EPS = 0.6;
  function inWindow(aDeg, win) {
    const f = norm(win.from), t = norm(win.to), a = norm(aDeg);
    return (f <= t) ? (a >= f && a <= t) : (a >= f || a <= t);
  }
  
function inForceGrayByRotation(rotDeg) {
  const a = ((rotDeg % 360) + 360) % 360;
  return FORCE_GRAY_WINDOWS_ROT.some(w => {
    // расширяем окно на ±WIN_EPS
    const f = ((w.from - WIN_EPS) % 360 + 360) % 360;
    const t = ((w.to   + WIN_EPS) % 360 + 360) % 360;
    return (f <= t) ? (a >= f && a <= t) : (a >= f || a <= t);
  });
}

  // цвет по углу (с картой)
function colorByAngle(aDeg) {
  // 1) если rotate попал в форс-окно — сразу серый
  const rotDeg = getRotationDeg(spinEl);   // тот самый элемент, который крутится
  if (inForceGrayByRotation(rotDeg)) return HEX.gray;

  // 2) дальше всё как было (карта сегментов и т.д.)
  if (!SEG_EDGES || !SEG_EDGES.length) return null;

  let idx = SEG_EDGES.length - 1;
  for (let i = 0; i < SEG_EDGES.length; i++) {
    const e = SEG_EDGES[i];
    const next = SEG_EDGES[(i + 1) % SEG_EDGES.length];
    const span = ((next - e) % 360 + 360) % 360;
    const off  = ((aDeg - e) % 360 + 360) % 360;
    if (off < span) { idx = i; break; }
  }
  const key = SEG_COLORS[idx] || 'gray';
  return HEX[key] || HEX.gray;
}

  // применяем цвет к стрелке (совместимо с <i>/SVG/CSS-треугольником)
  (function injectStyle(){
    const st=document.createElement('style');
    st.textContent = `
      ${ARROW_SEL}, ${ARROW_SEL} *, ${ARROW_SEL}::before, ${ARROW_SEL}::after {
        color: var(--x50-arrow-color, currentColor) !important;
        fill:  var(--x50-arrow-color, currentColor) !important;
        stroke:var(--x50-arrow-color, currentColor) !important;
        border-bottom-color: var(--x50-arrow-color, currentColor) !important;
      }
    `;
    document.head.appendChild(st);
  })();
  function applyHex(hex) {
    arrow.style.setProperty('--x50-arrow-color', hex);
    arrow.style.setProperty('color',  hex, 'important');
    arrow.style.setProperty('fill',   hex, 'important');
    arrow.style.setProperty('stroke', hex, 'important');
    arrow.style.setProperty('border-bottom-color', hex, 'important');
  }

  // цикл
  let ready=false, lastHex=null;
  function tick() {
    try {
      if (!ready) {
        ready = redrawOff() && buildSegmentMap();
        if (!ready) return requestAnimationFrame(tick);
      }
      const a   = pointerAngleOnImage();
      const hex = colorByAngle(a);
      if (hex && hex !== lastHex) { lastHex = hex; applyHex(hex); }
    } catch {}
    requestAnimationFrame(tick);
  }

  if (imgEl.complete) tick();
  else imgEl.addEventListener('load', tick, { once:true });

})();





function startOrSyncX50Wheel() {
    if (!currentRollData) return;

    const { rotate, duration, startTime } = currentRollData;
    const elapsed = Date.now() - startTime;

    const $wheel = $(".x50-wheel");
    if (elapsed >= duration) {
        $wheel.css('transition', 'none').css('transform', `rotate(${rotate}deg)`);
        return;
    }

    const progress = Math.max(0, Math.min(1, elapsed / duration));
    const currentRotate = rotate * progress;
    const remaining = Math.max(0, duration - elapsed);

    $wheel.css({
        'transition': 'none',
        'transform-origin': '50% 50%',
        'transform': `rotate(${currentRotate}deg)`
    });
	
	$("#status-x50").html('Вращение...');

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            $wheel.css('transition', `transform ${remaining}ms cubic-bezier(.4,.1,0,1)`);
            $wheel.css('transform', `rotate(${rotate}deg)`);
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    if (localStorage.getItem('sounds') === null) {
        localStorage.setItem('sounds', 'true');
    }
});


function open_page(e) {
  // Сбрасываем скролл
  $('body, html').scrollTop(0);
  $(".win-popup").hide();

  // Скрываем все страницы
  $(".main-content").each(function() {
    $(this)
      .removeClass("active")
      .css({
        width: "0",
        height: "0",
        opacity: "0",
        visibility: "hidden",
        overflow: "hidden",
        pointerEvents: "none"
      });
  });

  // Показываем нужную страницу
  var $page = $("#" + e);
  $page.addClass("active").css({
    width: "",
    height: "",
    opacity: "1",
    visibility: "visible",
    overflow: "",
    pointerEvents: "auto"
  });

  // --- Обработка специфичных страниц ---
  if (e === "crash") {
    /*(new Graph).startRendering(document.getElementById("crash-graph"), {
      controlsSize: "small",
      currentTheme: "black",
      width: $(".crash-game-graph").width(),
      height: 250
    })*/
  }

  if(e == "mines") {
    var scrollContainer = document.querySelector('.scroll-container');
    var activeCoef = document.querySelector('.coef.active');

    if (activeCoef && scrollContainer) {
      activeCoef.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }		
  }

  if (e === "x50") {
    startOrSyncX50Wheel();
  }    
}



function syncCrashGameState() {
    if (Engine.gameState === "STARTED") {
        // Рассчитываем прошедшее время
        const currentTime = new Date().getTime();
        const elapsedTime = currentTime - Engine.crashTime;
        
        // Обновляем множитель с использованием правильной функции
        const currentMultiplier = calculateCurrentMultiplier(elapsedTime);
        $(".game-multiplier").text(currentMultiplier.toFixed(2) + "x");
        
        // Обновляем график если возможно
        if (typeof Graph !== 'undefined' && typeof Graph.update === 'function') {
            Graph.update(currentMultiplier); // передаем текущий множитель
        }
        
        console.log("Crash game synchronized:", currentMultiplier.toFixed(2) + "x");
    } else if (Engine.gameState === "CONNECTING") {
        $(".game-multiplier").text("0.00x");
        $(".launch").hide();
    }
}

// Функция расчета множителя (такая же как на бекенде)
function calculateCurrentMultiplier(elapsedMs) {
    function calcCrash2(ms) {
        var r = 0.00012;
        return Math.pow(Math.E, r * ms);
    }
    
    function calcCrash1(ms) {
        var gamePayout = Math.floor(100 * calcCrash2(ms)) / 100;
        return gamePayout;
    }
    
    return calcCrash1(elapsedMs);
}

function modal(id) {
    const modalEl = document.getElementById(id);
    if (!modalEl) return console.error(`Модалка с id="${id}" не найдена`);

    modalEl.style.display = 'flex';

    const closeEls = modalEl.querySelectorAll('.modal-close');
    closeEls.forEach(btn => {
        btn.addEventListener('click', () => closeModal(modalEl), { once: true });
    });

    modalEl.addEventListener('click', function handler(e) {
        if (e.target === modalEl) {
            closeModal(modalEl);
            modalEl.removeEventListener('click', handler);
        }
    });

    function escHandler(e) {
        if (e.key === 'Escape') {
            closeModal(modalEl);
            window.removeEventListener('keydown', escHandler);
        }
    }
    window.addEventListener('keydown', escHandler);
}

function closeModal(el) {
    el.style.display = 'none';
}


function closeModal(el) {
    el.style.display = 'none';
}

function openCheck(game, hash, salt, result){
   if(game == "") return notify('error', 'Для начала сыграйте игру!');
   modal('verify' + game);
   $("#hashCheck" + game).val(hash);
   $("#resultCheck" + game).val(result);
   $("#saltCheck" + game).val(salt);
}

var socket = null;

function generateCoefficients(mines) {
  coefList.innerHTML = '';

  const xb = 25 - Number(mines); // количество безопасных клеток
  if (xb <= 0) return;

  // стартовое значение exactly как на бэке
  let next_coeff = (25 / xb) * 0.96; // full precision (не округляем здесь)
  let steps = 0;

  while (steps < xb) {
    // 1) Визуальное отображение (2 знака), именно так, как видит пользователь
    const display = Number(next_coeff.toFixed(2));

    const coefDiv = document.createElement('div');
    coefDiv.className = 'coef';
    coefDiv.id = (steps + 1).toString(); // добавляем id начиная с 1
    
    // Создаем span для шага
    const stepSpan = document.createElement('span');
    stepSpan.className = 'step-mine-coeff';
    stepSpan.textContent = `шаг ${coefDiv.id}`;
    
    // Добавляем коэффициент и span в div
    coefDiv.textContent = `x${display.toFixed(2)} `;
    coefDiv.appendChild(stepSpan);
    
    coefList.appendChild(coefDiv);

    // 2) Подготовка следующего коэффициента — строго по бэку:
    // nx = xb - game.steps  (game.steps = steps в нашей симуляции)
    const nx = xb - steps;
    // формула: ((25 - game.steps) / nx) * game.next_coeff
    // где game.next_coeff — текущее (непосредственно предыдущее) значение next_coeff (full precision)
    const calc = ((25 - steps) / nx) * next_coeff;

    // сервер делает parseFloat(...).toFixed(2) — то есть сохраняет ОКРУГЛЁННОЕ до 2 знаков
    // мы имитируем это: округляем и используем это округлённое значение для следующей итерации
    next_coeff = Number(calc.toFixed(2));

    // 3) далее шаг увеличивается (как на сервере: steps++ после обновления next_coeff)
    steps++;
  }
}


mineRange.addEventListener('input', () => {
    generateCoefficients(mineRange.value);
});

generateCoefficients(mineRange.value);

$(function() {
	
socket = io(URL_SERVER, {
    path: '/socket.io/'
});
	
    socket.on('connect', function(msg){	  	
	   socket.emit('hash', auth_token);
	});
	
	socket.on('message', function(message){
        emit(message);
    });	
	
	socket.on('disconnect', function(message){
        notify('error', 'Ошибка подключения!');
    });		
	
	socket.on('counter', function(data){
	    $("#online").html(data.data);
    });		
});

    const range = document.getElementById('mineRange');
    const tooltip = document.getElementById('tooltip');

    function updateTooltipPosition() {
      const percent = (range.value - range.min) / (range.max - range.min);
      const thumbWidth = 20; // as defined in CSS
      const trackWidth = range.offsetWidth;
      const left = percent * (trackWidth - thumbWidth) + thumbWidth / 2;

      tooltip.style.left = `${left}px`;
      tooltip.textContent = range.value;
	  mines_am = range.value;
    }

    range.addEventListener('input', () => {
      updateTooltipPosition();
      tooltip.style.opacity = '1';
    });

    range.addEventListener('mouseup', () => {
      tooltip.style.opacity = '0';
    });

    range.addEventListener('touchend', () => {
      tooltip.style.opacity = '0';
    });

    // Init position
    updateTooltipPosition();

function send(msg) {
	if (socket) {
		socket.emit('mes', msg);
	}
}

async function CopyDomain() {
    const textToCopy = "@WelpCasino";
    
    try {
        // Пробуем использовать современный Clipboard API
        await navigator.clipboard.writeText(textToCopy);
        notify('success', 'Успешно скопировано!');
    } catch (err) {
        console.error("Ошибка при копировании (Clipboard API): ", err);
        
        // Fallback для старых браузеров
        const textarea = document.createElement("textarea");
        textarea.value = textToCopy;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand("copy");
            notify('success', 'Скопировано в буфер обмена!');
        } catch (err2) {
            console.error("Ошибка при копировании (fallback): ", err2);
            alert("Не удалось скопировать текст");
        }
        
        document.body.removeChild(textarea);
    }
}

document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.getElementById('carousel');
  const carouselInner = document.getElementById('carouselInner');
  const indicatorsContainer = document.getElementById('carouselIndicators');

  const slides = carouselInner.querySelectorAll('.carousel-slide');
  let index = 0;
  let autoSlide;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let dragging = false;

  // Создаём индикаторы
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('indicator');
    dot.addEventListener('click', () => showSlide(i));
    indicatorsContainer.appendChild(dot);
  });
  const indicators = indicatorsContainer.querySelectorAll('.indicator');

  function updateIndicators() {
    indicators.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  function showSlide(i, animate = true) {
    index = (i + slides.length) % slides.length;
    carouselInner.style.transition = animate ? 'transform 0.4s ease' : 'none';
    currentTranslate = -index * carousel.offsetWidth;
    prevTranslate = currentTranslate;
    carouselInner.style.transform = `translateX(${currentTranslate}px)`;
    updateIndicators();
  }

  function nextSlide() { showSlide(index + 1); }
  function prevSlide() { showSlide(index - 1); }

  // Автопрокрутка
  function startAutoSlide() {
    autoSlide = setInterval(nextSlide, 5000);
  }
  function stopAutoSlide() {
    clearInterval(autoSlide);
  }

  carousel.addEventListener('mouseenter', stopAutoSlide);
  carousel.addEventListener('mouseleave', startAutoSlide);

  // ==== Полноценный свайп ====
  carousel.addEventListener('touchstart', touchStart);
  carousel.addEventListener('touchmove', touchMove);
  carousel.addEventListener('touchend', touchEnd);

  function touchStart(e) {
    startX = e.touches[0].clientX;
    dragging = true;
    stopAutoSlide();
    carouselInner.style.transition = 'none';
  }

  function touchMove(e) {
    if (!dragging) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    currentTranslate = prevTranslate + diff;
    carouselInner.style.transform = `translateX(${currentTranslate}px)`;
  }

  function touchEnd(e) {
    dragging = false;
    const movedBy = currentTranslate - prevTranslate;

    if (movedBy < -50) {
      nextSlide();
    } else if (movedBy > 50) {
      prevSlide();
    } else {
      showSlide(index); // вернуться на место
    }
    startAutoSlide();
  }

  // Инициализация
  showSlide(0);
  startAutoSlide();

  // Подгон ширины при ресайзе
  window.addEventListener('resize', () => {
    showSlide(index, false);
  });
});

function withdrawRefBalance(){
   send({"type": "withdrawRefBalance"})
}

function claimDailyBonus(){
   send({"type": "claimDailyBonus"})
}

function copyReferralLink() {
  // Находим элемент с классом referral-link
  const referralLinkDiv = document.querySelector('div.referral-link');
  
  if (referralLinkDiv) {
    // Получаем текст из div
    const textToCopy = referralLinkDiv.textContent || referralLinkDiv.innerText;
    
    // Используем Clipboard API для копирования
    navigator.clipboard.writeText(textToCopy.trim())
      .then(() => {
        notify('success', 'Реферальная ссылка успешно скопирована!');
      })
      .catch(err => {
        // Альтернативный метод для старых браузеров
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy.trim();
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        notify('success', 'Реферальная ссылка успешно скопирована!');
      });
  } else {
    console.error('Элемент с классом referral-link не найден');
  }
}

const content = document.getElementById('collapsible-content');
const arrow = document.getElementById('toggle-arrow');

// Отменяем выделение при клике
arrow.addEventListener('mousedown', e => e.preventDefault());

arrow.addEventListener('click', () => {
  content.classList.toggle('expanded');
  arrow.classList.toggle('rotated');
});


$(document).on('click', '.outcome-option', function() {
    $(".outcome-option").removeClass("active");
	$(this).addClass('active');
});

function createMines() {
    send({"type": "createMines", "amount": $("#betMines").val(), "mines": mines_am})
}

function sendDice_animation(e){
	  $("#dicer").html('');
      lottie.loadAnimation({
        container: document.getElementById('dicer'),
        renderer: 'svg',
        loop: false,
        autoplay: true,
        path: 'assets/animations/dice'+e+'.json'
      });	
}

let currentGameMode = '';
let currentNumber = null;

// Установка режима игры
function setGameMode(mode, number = null, el) {
	$(".outcome-option").removeClass("active");
	$(el).addClass('active');
    currentGameMode = mode;
    currentNumber = number;
}

function betCube() {
    send({"type": "betCube", "bet": $("#betDice").val(), "mode": currentGameMode, "number": currentNumber})
}

function diceCheck(e) {
    send({"type": "diceCheck", "id": e})
}

function minesCheck(e) {
    send({"type": "minesCheck", "id": e})
}

function x50Check(e) {
    send({"type": "x50Check", "id": e})
}

function notify(res, msg){
 if(res == "error") var title = "Ошибка";
 if(res == "success") var title = "Успешно";
 if($(".sn-notify").length > 0){
    $(".sn-notify").remove();
 }
 new Notify({
    status: res,
    title: title,
    text: msg,
    effect: 'fade',
    speed: 300,
    customClass: null,
    customIcon: null,
    showIcon: true,
    showCloseButton: true,
    autoclose: true,
    autotimeout: 2000,
    gap: 20,
    distance: 20,
    type: 'outline',
    position: 'x-center'
  })	
}

var Engine = {
    gameState: "CONNECTING",
    startTime: (new Date).getTime(),
    gameCrash: 0,
    elapsed: 0,
    crashTime: 0,
    graphPayout: 1
};

function getCookie(name) {
    const nameEncoded = encodeURIComponent(name).replace(/[\-\.\+\*]/g, "\\$&");    
    const regex = new RegExp(`(?:(?:^|.*;\\s*)${nameEncoded}\\s*\\=\\s*([^;]*).*$)|^.*$`);   
    const value = document.cookie.replace(regex, "$1");
    return value ? decodeURIComponent(value) : null;
}

// Текущие значения
let currentCoeff = 0;
let currentBet = 0;
let balance = 10000; // Примерный баланс, можно получить из системы

// Обработка кнопок быстрого увеличения ставки
document.querySelectorAll('.quick-amount').forEach(button => {
  button.addEventListener('click', () => {
	if(button.getAttribute('data-game') == "cube") var betInput = document.querySelector('#betDice');
	if(button.getAttribute('data-game') == "mines") var betInput = document.querySelector('#betMines');
	if(button.getAttribute('data-game') == "x50") var betInput = document.querySelector('#betX50');
	if(button.getAttribute('data-game') == "crash") var betInput = document.querySelector('#betCrash');
	if(button.getAttribute('data-game') == "crashAuto") var betInput = document.querySelector('#crashAuto');
	if(button.getAttribute('data-game') == "tower") var betInput = document.querySelector('#betTower');
    let currentValue = parseInt(betInput.value) || 0;
    const balance = parseInt(document.getElementById('balance').textContent) || 0;

    const action = button.getAttribute('data-add');
    
    switch (action) {
      case 'clear':
        currentValue = '';
        break;
      case 'plus100':
        currentValue += parseInt(100);
        break;	  
      case 'plus1k':
        currentValue += parseInt(1000);
        break;
      case 'half':
        currentValue = parseInt(currentValue / 2);
        break;		
      case 'double':
        currentValue = parseInt(currentValue * 2);
        break;
      case 'all':
        currentValue = balance;
        break;
		
      case 'pervoe':
        currentValue = "1.50";
        break;
      case 'vtoroe':
        currentValue = "2.00";
        break;		
      case 'tretee':
        currentValue = "10.00";
        break;
      case 'chetvertoe':
        currentValue = "100.00";
        break;		
    }

    // Ограничим значение балансом и не даём отрицательных значений
    currentValue = Math.min(currentValue, balance);
    currentValue = Math.max(0, currentValue);

    // Обновим input
    betInput.value = currentValue;

    // Обновим возможный выигрыш
    if (typeof calculateWin === 'function') {
      calculateWin();
    }

    // Триггерим событие input
    betInput.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

function updateBalance(e){
   $(".balance").html(parseInt(e));
   $("#balance").html(parseInt(e));
}

$(document).ready(function() {
  $('#amountWithdraw').on('keyup', function() {
    let value = $(this).val();

    // Пример: оставить только цифры и точку (если это денежное значение)
    value = value.replace(/[^\d.]/g, '');

    if (value.indexOf('.') !== -1) {
      let parts = value.split('.');
      parts[1] = parts[1].substring(0, 2);
      value = parts[0] + '.' + parts[1];
    }

    var valueinusdt = (value / 100) * 1;
	$("#toGetWithdraw").val(parseFloat(valueinusdt).toFixed(2));
  });
});

function withdraw(){
   send({"type": "withdraw", "amount": $("#amountWithdraw").val()})
}

function historyTransactions(){
  send({"type": "historyTransactions"})
}

$(document).on('click', '.transaction-cancel', function() {
    // Получаем ID выплаты из data-атрибута
    const withdrawalId = $(this).data('id');
    
    // Добавляем класс "loading" для индикации загрузки
    $(this).html('<i class="fas fa-spinner fa-spin"></i>');
    $(this).prop('disabled', true);
    
    send({"type": "cancelWithdrawal", "id": withdrawalId})
});

function promo(){
  send({"type": "activatePromo", "promo": $("#promo").val(), "captcha": $("#g-recaptcha-response").val()})
}

function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || 
           (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function deposit() {
    const formData = new FormData();
    formData.append('amount', $("#depAmount").val());
    formData.append('user_id', USER_ID);

    fetch('api/redirect_deposit_kb.php', { // замените на путь к вашему PHP-файлу
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success === 'success') {
            // Перенаправляем на ссылку оплаты
            // Открыть ссылку оплаты в новой вкладке
			if(isIOS()){
			  window.location.href = data.pay_url;
			}
			else{
			   window.open(data.pay_url, '_blank');	
			}

        } else {
            notify('error', data.mess);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
		notify('error', 'Произошла ошибка при отправке запроса.');
    });
}

$('.cell').on('click', function() {
  var tile = $(this).attr('id');
  send({"type": "playMines", "tile": tile})
});

function shuffle_arr(e) {
    let t, a = e.length;
    for (; 0 != a;) t = Math.floor(Math.random() * a), a--, [e[a], e[t]] = [e[t], e[a]];
    return e
}

function cashoutMines() {
    send({
        type: "takeMines"
    })
}

function joinx50(e){
   send({
	   type: "joinx50",
	   amount: $("#betX50").val(),
	   where: e
   });
}

// Обновленная функция добавления элемента истории
function addHistX50(id, coeff) {
    const historyContainer = $(".x50-history");
    const historyLines = historyContainer.find(".line-x50");
    
    // Удаляем первую строку, если достигли лимита (20 строк)
    if (historyLines.length >= 20) {
        historyLines.first().remove();
    }
    
    // Добавляем новую строку (prepend - чтобы новые были сверху)
    historyContainer.prepend(
        `<div class="line-x50 x${coeff}-color" onclick="x50Check(${id})" idroll="${id}">
        </div>`
    );
}

let wheelStartTime = null; // время старта от сервера
let wheelEndRotate = null;
let wheelDuration = 10000; // ms

function isVisible(el) {
    if (!el || !el.length) return false;
    const dom = el[0] || el;
    const rects = dom.getClientRects();
    if (!rects || rects.length === 0) return false;
    const cs = window.getComputedStyle(dom);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
}

function applyAnimationToWheel() {
    const $wheel = $('.x50-wheel');
    if (!$wheel.length || wheelStartTime == null || wheelEndRotate == null) return;

    const now = Date.now();
    const elapsed = now - wheelStartTime;

    if (elapsed >= wheelDuration) {
        $wheel.css('transition', 'none').css('transform', `rotate(${wheelEndRotate}deg)`);
        return;
    }

    const progress = Math.max(0, Math.min(1, elapsed / wheelDuration));
    const currentRotate = wheelEndRotate * progress;
    const remaining = Math.max(0, wheelDuration - elapsed);

    $wheel.css({
        'transition': 'none',
        'transform-origin': '50% 50%',
        'transform': `rotate(${currentRotate}deg)`
    });

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {

            // Случайное небольшое смещение в конце, чтобы интрига была
            const sectors = 12; // допустим, 12 секторов
            const sectorAngle = 360 / sectors;
            const randomOffset = (Math.random() - 0.5) * sectorAngle; // может перекатиться на соседний

            $wheel.css('transition', `transform ${remaining}ms cubic-bezier(0.25, 0.1, 0.25, 1)`);
            $wheel.css('transform', `rotate(${wheelEndRotate + randomOffset}deg)`);
        });
    });
}


function waitForVisibleAndApply() {
    const $x50 = $('#x50');
    if (isVisible($x50) && isVisible($('.x50-wheel'))) {
        applyAnimationToWheel();
        cleanupWatchers();
        return true;
    }
    return false;
}

function cleanupWatchers() {
    if (window._x50_waitInterval) {
        clearInterval(window._x50_waitInterval);
        window._x50_waitInterval = null;
    }
    if (window._x50_mutObserver) {
        try { window._x50_mutObserver.disconnect(); } catch(e){}
        window._x50_mutObserver = null;
    }
    if (window._x50_visibilityHandler) {
        document.removeEventListener('visibilitychange', window._x50_visibilityHandler);
        window._x50_visibilityHandler = null;
    }
}

$(function(){ buildTowerCoefs(); });


function buildTowerCoefs(){
  const $coefs = $('#tower-coefs').empty();

  // ряды идут сверху вниз: col-tower-1 ... col-tower-N
  const rows = [];
  $('[class*="col-tower-"]').each(function(){
    const m = [...this.classList].find(c=>/^col-tower-\d+$/.test(c));
    if (!m) return;
    const idx = parseInt(m.split('-').pop(),10);
    if (!rows[idx]) rows[idx] = true;
  });

  for (let i=1;i<rows.length;i++){
    if (!rows[i]) continue;
    // берём текст коэффициента из первой кнопки ряда
    const $btn = $(`.col-tower-${i}`).first().find('button .fit-inner').first();
    const coefText = ($btn.text() || '').trim(); // типа "8.85x"
    const $item = $(`<div class="tower-coef-item" data-row="${i}">${coefText || ''}</div>`);
    $coefs.append($item);
  }
}

// ===== утилиты =====
function rowIdxByTile(tile){ return Math.ceil(parseInt(tile,10)/5); }
function setGem($btn){
  $btn.css("border-color", "#4bb543")
      .html('<img src="assets/images/gem-tower.png" width="48" style="transform: scale(1.5);" />');
}
function setBomb($btn){
  $btn.css("border-color", "#ff0000")
      .html('<img src="assets/images/bomb-tower.png" width="48" style="transform: scale(1.5);" />');
}
function hasGemOrBomb($btn){
  return $btn.find('img[src*="gem-tower"], img[src*="bomb-tower"]').length > 0;
}

// детерминированный RNG + расклад ряда
function rng(seed){ return function(){ seed|=0; seed=(seed+0x6D2B79F5)|0; let t=Math.imul(seed^seed>>>15,1|seed); t=(t+Math.imul(t^t>>>7,61|t))^t; return ((t^t>>>14)>>>0)/4294967296; } }
function rowTiles(rowIdx){ const s=(rowIdx-1)*5+1; return [s,s+1,s+2,s+3,s+4]; }
function dShuffle(arr, seed){ const r=rng(seed); const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }

/**
 * Возвращает {bombs:Set<number>, gems:Set<number>} для конкретного ряда
 * pickedTile — открытая клетка в этом ряду
 * isWinOnThisRow — true, если клик в этом ряду был выигрышным
 */
function getRowLayout({seed,rowIdx,mines,pickedTile,isWinOnThisRow}){
  const tiles=rowTiles(rowIdx);
  if(!pickedTile || !tiles.includes(pickedTile)) return {bombs:new Set(),gems:new Set()};
  const perSeed=(seed ^ (rowIdx*73856093))>>>0;
  const others=tiles.filter(t=>t!==pickedTile);
  const sh=dShuffle(others, perSeed);
  const bombs=new Set();
  if(isWinOnThisRow){
    for(let i=0;i<Math.min(mines, sh.length);i++) bombs.add(sh[i]);
  }else{
    bombs.add(pickedTile);
    const need=Math.max(mines-1,0);
    for(let i=0;i<Math.min(need, sh.length);i++) bombs.add(sh[i]);
  }
  const gems=new Set(tiles.filter(t=>!bombs.has(t)));
  return {bombs,gems};
}

// базовая вероятность для расчёта коэффициентов по числу мин
function baseByMines(mines){
  switch (+mines) {
    case 1: return 0.8;
    case 2: return 0.6;
    case 3: return 0.4;
    case 4: return 0.2;
    default: return 0.8;
  }
}

function addCrashBet(e) {
    let bet = '';
    bet += '<div class="bet-item ' + e.id + '"><span class="nickname-x50">' + e.name + '</span><span>' + parseInt(e.amount) + ' <img src="assets/images/coin.png" width="22" style="vertical-align: -2px;"></span></div>';
    
    // Добавляем новую ставку
    $(".crashBets").prepend(bet);
    
    // Сортируем все ставки
    sortCrashBets();
}

function sortCrashBets() {
    // Получаем все ставки
    const bets = $(".crashBets .bet-item").detach();
    
    // Сортируем по сумме ставки (по убыванию)
    bets.sort(function(a, b) {
        const amountA = parseInt($(a).find('span:last').text());
        const amountB = parseInt($(b).find('span:last').text());
        return amountB - amountA; // по убыванию
    });
    
    // Добавляем отсортированные ставки обратно
    $(".crashBets").append(bets);
}

var ServerCrashData = {
   crashState: null,
   crashTime: null,
   serverTime: null
};

function addHistCrash(e, t) {
    // Проверка должна быть в САМОМ НАЧАЛЕ!
    if (typeof t !== 'number' || isNaN(t) || t <= 0) {
        console.error('Invalid game_id in addHistCrash:', t);
        return;
    }
    
    // Проверяем, нет ли уже игры с таким ID в истории
    const existingElement = $(`#crHist .hist-crash[onclick*="verifyCrash(${t})"]`);
    if (existingElement.length > 0) {
        console.log('Game already exists in history, skipping:', t);
        return;
    }
    
    // Ограничиваем историю 10 элементами
    if ($("#crHist .hist-crash").length >= 10) {
        $("#crHist .hist-crash").last().remove();
    }
    
    // Определяем цвет
    var a = "#414743";
	var c = "transparent";
    if (e >= 2){
		a = "#289e4b";
		c = "#289e4b";
	}
	
	
	var value = Number(e);
    
    $("#crHist").prepend(
        "<div class='hist-crash' onclick='verifyCrash(" + t + ")' " +
        "style='background:"+c+";border:2px solid " + a + "'>" +
        "<center>" + value.toFixed(2) + "x</center></div>"
    );
}

function verifyCrash(e){
   send({"type": "verifyCrash", "id": e})
}

$(function(){
      /*lottie.loadAnimation({
        container: document.getElementById('rocket'),
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'assets/animations/raketka.json'
      });*/
});

const processedEvents = {};

// детерминированный PRNG (mulberry32)
function rng(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

// получить id клеток ряда по rowIdx (1..10)
function rowTiles(rowIdx) {
  const start = (rowIdx - 1) * 5 + 1;
  return [start, start+1, start+2, start+3, start+4];
}

// детерминированная «перемешка» по seed
function dShuffle(arr, seed) {
  const rnd = rng(seed);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Возвращает {bombs:Set<number>, gems:Set<number>}
 * для КОНКРЕТНОГО ряда, учитывая:
 *  - seed игры
 *  - rowIdx (1..10)
 *  - mines (1..4)
 *  - pickedTile (если ряд уже открыт кликом)
 *  - isWinOnThisRow (true если клик в этом ряду был выигрышным)
 */
 
 function highlightCoefRow(rowIdx) {
  // снимаем выделение со всех
  document.querySelectorAll('.tower-coef-item').forEach(el => {
    el.classList.remove('active');
  });

  // находим конкретный элемент по data-атрибуту
  const target = document.querySelector(`.tower-coef-item[data-row="${rowIdx}"]`);
  if (target) {
    target.classList.add('active');
  }
}


function getRowLayout({seed, rowIdx, mines, pickedTile, isWinOnThisRow}) {
  const tiles = rowTiles(rowIdx);
  const perRowSeed = (seed ^ (rowIdx * 73856093)) >>> 0;

  // если клик был в этом ряду:
  if (pickedTile && tiles.includes(pickedTile)) {
    const others = tiles.filter(t => t !== pickedTile);
    const shuffled = dShuffle(others, perRowSeed);

    let bombs = new Set();
    if (isWinOnThisRow) {
      // выбранная - ГЕМ; среди остальных — ровно mines бомб
      for (let i = 0; i < Math.min(mines, shuffled.length); i++) bombs.add(shuffled[i]);
    } else {
      // выбранная - БОМБА; среди остальных — mines-1 бомб
      bombs.add(pickedTile);
      const need = Math.max(mines - 1, 0);
      for (let i = 0; i < Math.min(need, shuffled.length); i++) bombs.add(shuffled[i]);
    }
    const gems = new Set(tiles.filter(t => !bombs.has(t)));
    return {bombs, gems};
  }

  // ряд ещё не открывали — ничего не рисуем заранее
  return {bombs: new Set(), gems: new Set()};
}

function setGem($btn){
  $btn
    .addClass('revealed')
    .css("border-color", "#4bb543")
    .empty()
    .append('<img src="assets/images/gem-tower.png" alt="gem">');
}

function setBomb($btn){
  $btn
    .addClass('revealed')
    .css("border-color", "#ff0000")
    .empty()
    .append('<img src="assets/images/bomb-tower.png?v=2" alt="bomb">');
}

function resetCell($btn){
  $btn
    .removeClass('revealed')
    .css("border-color", "rgb(58, 58, 85)")
    .empty()
    .append('<span class="fit-inner"></span>'); // если нужно сохранить DOM для старого кода
}

function resetAllCells(){
  $('.towerbtn').each(function(){
    resetCell($(this));
  });
}

function rowIdxByTile(tile){ return Math.ceil(parseInt(tile,10)/5); }

function getMaxRowIdx() {
  let max = -Infinity;
  $('[class*="col-tower-"]').each(function(){
    this.className.split(/\s+/).forEach(cls => {
      const m = cls.match(/^col-tower-(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > max) max = n;
      }
    });
  });
  return max === -Infinity ? 0 : max;
}

function emit(message)
{
	var m = message;
	if(m.type == "welcome"){
       if(m.crashState == "STARTED"){
          ServerCrashData = {
             crashState: m.crashState,
             crashTime: m.crashTime,
			 serverTime: null
          };    
       }
	   startOrSyncX50Wheel();
	   $("#preloader").fadeOut();
	   logged_in = true;
	   $("#logged_out_user_block").hide();
	   USER_ID = m.userId;
	   $("#logged_in_user_block").css("display", "flex");
	   $(".balance").html(parseInt(m.balance));
	   $(".profile-icon").html("<img src='"+m.avatar+"?v="+m.time+"' style='border-radius:999px' width='36'/>");
	   $("#userId").html(USER_ID);
	   $(".referral-link").html('https://t.me/WelpGameBot?start='+m.tg_id+'');
	   $("#refTotal").html(m.refs);
	   $("#refEarned").html(m.ref_earned);
	   $("#refAvailable").html(m.ref_available);
	}	
if (m.type == "startingCrash") {
	ServerCrashData.crashTime = m.time;
	ServerCrashData.crashState = 'STARTING';
    if ($("#crash").css("visibility") != "hidden") {
        Engine.gameState = "STARTING";	
		Engine.startingTime = m.time;
    }
	$("#rocket").attr("style", "display:none");
	//ServerCrashData.crashTime = m.time;
    $('.infoSelectedGame[data-page="crash"] #statusInfoGame').text(m.time + "s last!");
}
if (m.type == "startedCrash") {
    // Обновляем временные параметры игры
    Engine.elapsed = m.elapsed;
    Engine.startTime = new Date().getTime();
    // Устанавливаем статус игры
    Engine.gameState = "IN_PROGRESS";
    $("#rocket").fadeIn();
    // Активируем кнопку присоединения
    $(".joinCrash").prop("disabled", false);
}
if ("towerCashout" == m.type) {
	$("#verifyBtnTower").prop('disabled', false);
    $("#verifyBtnTower").html('<i class="fa-solid fa-shield-halved"></i>');
    $("#verifyBtnTower").attr("onclick", "openCheck('Tower', '"+m.hash+"', '"+m.salt+"', '"+m.resultTower+"')");		
	$("#toweram_bombs button").prop('disabled', false);
	highlightCoefRow(0);
if (localStorage.getItem('sounds') === 'true') {
    var Sound1 = new Audio('assets/sounds/win.mp3?v=4');
    Sound1.currentTime = 0; // сбросить воспроизведение с начала
	Sound1.volume = 0.5;    // 30% громкости
    Sound1.play().catch(err => console.error("Ошибка воспроизведения:", err));
}		
	$(".towerbtn").css("border-color", "#3a3a55");
	$("#popup-multiplier-tower").html(parseFloat(m.coeff).toFixed(2));
	$("#popup-win-amount-tower").html(parseInt(m.win_sum));
	notify('success', "Вы выиграли <b>"+parseInt(m.win_sum)+"</b> монеток!");
	$(".win-popup").show();
 $(".main-content").not(".active").css({
    width: "0",
    height: "0",
    opacity: "0",
    visibility: "hidden",
    overflow: "hidden",
    pointerEvents: "none"
  });

  // Для активной страницы можно сбросить inline стили (если есть)
  $(".main-content.active").css({
    width: "",
    height: "",
    opacity: "1",
    visibility: "visible",
    overflow: "",
    pointerEvents: "auto"
  });

    $("#towerbetbtn").html("Сделать ставку");
	$("#towerbetbtn").attr("onclick", "createTower()");
    updateBalance(m.newbalance);
}	
if (m.type == "crashed") {
	$("#rocket").hide();
    // ПРОВЕРКА НА ВАЛИДНЫЙ game_id - ДОЛЖНА БЫТЬ ПЕРВОЙ!
    if (m.gameid === undefined || m.gameid === null || typeof m.gameid !== 'number' || isNaN(m.gameid) || m.gameid <= 0) {
        console.error('Invalid game_id in crashed event:', m.gameid);
        return; // Прерываем выполнение если game_id невалиден
    }
    
    // Проверяем, нет ли уже этой игры в истории
    const existingGame = $(`#crHist .hist-crash[onclick*="verifyCrash(${m.gameid})"]`);
    if (existingGame.length > 0) {
        console.log('Game already in history, skipping duplicate:', m.gameid);
        return; // Не добавляем дубликат
    }
    
    // Остальной код обработки crashed...
    if ($("#crash").css("visibility") != "hidden") {
        Engine.crashTime = m.time;
        Engine.gameCrash = m.number;
        Engine.gameState = "ENDED";
        $(".launch").addClass("blink");
        
        setTimeout(function() {
            $(".launch").fadeOut();
            $(".launch").removeClass("blink");
        }, 2000);
    }
    
    // Удаление старых записей истории (если больше 10)
    if ($("#crHist .hist-crash").length >= 10) {
        $("#crHist .hist-crash").last().remove();
    }
    
    // Определение цвета в зависимости от множителя
    const multiplier = m.number / 100;

    var crashColor = "#414743";
	var background = 'transparent';
    if (multiplier >= 2){
		crashColor = "#289e4b";	
		background = "#289e4b";	
	}
	
    
    // Добавление новой записи в историю
    $("#crHist").prepend(
        "<div class='hist-crash' onclick='verifyCrash(" + m.gameid + ")' " +
        "style='background:"+background+"; border: 2px solid " + crashColor + "'>" +
        "<center>" + parseFloat(multiplier).toFixed(2) + "x</center>" +
        "</div>"
    );
}
if ("createTower" == m.type) {
	$("#verifyBtnTower").prop('disabled', true);
    $("#verifyBtnTower").html('<i class="fa-solid fa-spinner"></i>');			
	highlightCoefRow(10);
   $("#toweram_bombs button").prop('disabled', true);
  $('.towerbtn').each(function(){
    resetCell($(this));
  });	
	$(".win-popup").hide();
$(document).ready(function() {
  // Применяем стили к неактивным страницам сразу при загрузке
  $(".main-content").not(".active").css({
    width: "0",
    height: "0",
    opacity: "0",
    visibility: "hidden",
    overflow: "hidden",
    pointerEvents: "none"
  });

  // Для активной страницы можно сбросить inline стили (если есть)
  $(".main-content.active").css({
    width: "",
    height: "",
    opacity: "1",
    visibility: "visible",
    overflow: "",
    pointerEvents: "auto"
  });
  
	var value_mines = tower_mines;
	if(value_mines == 1){
	var coeff_1 = (1/(0.8*1*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.8*0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.8*0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.8*0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.8*0.8*0.8*0.8))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.8*0.8*0.8))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.8*0.8))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.8*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}
	
	if(value_mines == 2){
	var coeff_1 = (1/(0.6*1*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.6*0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.6*0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.6*0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.6*0.6*0.6*0.6))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.6*0.6*0.6))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.6*0.6))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.6*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}	
	
	if(value_mines == 3){
	var coeff_1 = (1/(0.4*1*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.4*0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.4*0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.4*0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.4*0.4*0.4*0.4))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.4*0.4*0.4))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.4*0.4))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.4*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}

	if(value_mines == 4){
	var coeff_1 = (1/(0.2*1*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-1 button").html(parseFloat(coeff_1).toFixed(2) + "x");
	var coeff_2 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-2 button").html(parseFloat(coeff_2).toFixed(2) + "x");
	var coeff_3 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-3 button").html(parseFloat(coeff_3).toFixed(2) + "x");
	var coeff_4 = (1/(0.2*0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-4 button").html(parseFloat(coeff_4).toFixed(2) + "x");
	var coeff_5 = (1/(0.2*0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-5 button").html(parseFloat(coeff_5).toFixed(2) + "x");
	var coeff_6 = (1/(0.2*0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-6 button").html(parseFloat(coeff_6).toFixed(2) + "x");
	var coeff_7 = (1/(0.2*0.2*0.2*0.2))*0.95;
    $(".col-tower-7 button").html(parseFloat(coeff_7).toFixed(2) + "x");
	var coeff_8 = (1/(0.2*0.2*0.2))*0.95;
    $(".col-tower-8 button").html(parseFloat(coeff_8).toFixed(2) + "x");
	var coeff_9 = (1/(0.2*0.2))*0.95;
    $(".col-tower-9 button").html(parseFloat(coeff_9).toFixed(2) + "x");
	var coeff_10 = (1/(0.2*1))*0.95;
    $(".col-tower-10 button").html(parseFloat(coeff_10).toFixed(2) + "x");		
	}	
	
});	
	
   $(".towerbtn").css("border-color", "#3a3a55")
   $(".col-tower-10 button").css("border-color", "orange")
   $("#towerbetbtn").attr("onclick", "cashoutTower()");
   $("#towerbetbtn").html("Забрать " + parseInt(m.possible_cashout));
   updateBalance(m.newbalance);
}
if ("towerPlay" == m.type) {
  const seed   = parseInt(m.layout_seed,10) || 0;
  const mines  = parseInt(m.mines,10) || 0;
  const picked = parseInt(m.tile,10);
  const rowIdx = rowIdxByTile(picked);

  const position = 11 - m.current_pos; // как у тебя
  $(".col-tower-" + position + " button").css("border-color", "orange");
  highlightCoefRow(position);

  const layout = getRowLayout({
    seed,
    rowIdx,
    mines,
    pickedTile: picked,
    isWinOnThisRow: m.win == 1
  });

  const $rowButtons = $('.col-tower-' + rowIdx).find('button.towerbtn');

  // применяем расклад
  $rowButtons.each(function(){
    const t = parseInt($(this).attr('tile_id'),10);
    if (layout.bombs.has(t)) setBomb($(this));
    if (layout.gems.has(t))  setGem($(this));
  });

  // >>> ИЗМЕНЁННЫЙ БЛОК <<<
  if (m.win == 1) {
    const curpos = m.current_pos;
	console.log("pos: " +curpos);
    if (curpos >= 11) {
      // Победа на последней строке — сразу кэшаут
      setTimeout(function(){
		  send({"type": "towerCashout"})
	  }, 150);
    } else {
      // Иначе просто обновляем кнопку "Забрать ..."
      $("#towerbetbtn").html("Забрать " + parseInt(m.possible_win, 10));
    }
  } else {
	$("#verifyBtnTower").prop('disabled', false);
    $("#verifyBtnTower").html('<i class="fa-solid fa-shield-halved"></i>');
    $("#verifyBtnTower").attr("onclick", "openCheck('Tower', '"+m.hash+"', '"+m.salt+"', '"+m.resultTower+"')");		  
    highlightCoefRow(0);
	$("#toweram_bombs button").prop('disabled', false);
    $("#towerbetbtn").prop('disabled', true);
    $("#towerbetbtn").html("Сделать ставку");
    $("#towerbetbtn").attr("onclick", "createTower()");
    $("#towerbetbtn").prop('disabled', false);
  }
}


if ("activeTower" == m.type) {
  if (m.active == 1) {
    // UI выбора мин
	$("#verifyBtnTower").prop('disabled', true);
    $("#verifyBtnTower").html('<i class="fa-solid fa-spinner"></i>');		
    $('button[onclick="editBombsTower('+m.mines+')"]').addClass('active');
    $("#toweram_bombs button").prop('disabled', true);

    // очистить поле
    $(".towerbtn").css("border-color", "#3a3a55").html("");

    // показать активную страницу / скрыть остальные
    $(".main-content").not(".active").css({
      width: "0", height: "0", opacity: "0",
      visibility: "hidden", overflow: "hidden", pointerEvents: "none"
    });
    $(".main-content.active").css({
      width: "", height: "", opacity: "1",
      visibility: "visible", overflow: "", pointerEvents: "auto"
    });

    // кнопка кэшаута и подсветка текущего ряда
    $("#towerbetbtn").html("Забрать " + parseInt(m.current_amount));
    $("#towerbetbtn").attr("onclick", "cashoutTower()");
    const position = 11 - m.current_pos; // твоя логика
    if (typeof highlightCoefRow === "function") highlightCoefRow(position);
    $(".col-tower-" + position + " button").css("border-color", "orange");

    // ===== восстановление расклада из seed + открытых клеток =====
    const seed  = parseInt(m.layout_seed,10) || 0;
    const mines = parseInt(m.mines,10) || 0;

    const opened = (m.tiles || "").split(",").filter(Boolean).map(x=>parseInt(x,10));
    // для активной игры все открытые были выигрышными => по ряду ровно 1 pickedTile
    const pickedByRow = {};
    opened.forEach(t => pickedByRow[rowIdxByTile(t)] = t);

    Object.entries(pickedByRow).forEach(([rowIdxStr, pickedTile]) => {
      const rowIdx = parseInt(rowIdxStr,10);
      const layout = getRowLayout({
        seed, rowIdx, mines, pickedTile, isWinOnThisRow: true
      });
      const $rowButtons = $('.col-tower-' + rowIdx).find('button.towerbtn');
      $rowButtons.each(function(){
        const t = parseInt($(this).attr('tile_id'),10);
        if (layout.bombs.has(t)) setBomb($(this));
        if (layout.gems.has(t))  setGem($(this));
      });
    });

    // ===== после восстановления: заполнить коэффициенты только пустым кнопкам =====
    const base = baseByMines(mines);
    for (let i = 1; i <= 10; i++) {
      const coeffText = (0.95 / Math.pow(base, (11 - i))).toFixed(2) + "x";
      $('.col-tower-' + i + ' button.towerbtn').each(function () {
        const $btn = $(this);
        if (!hasGemOrBomb($btn)) {
          $btn.html(coeffText);
        }
      });
    }
  }
}


if (m.type == "resetCrash") {
	$(".joinCrash").prop('disabled', false);
    $(".crashBets").empty();
    $(".joinCrash").attr("data-todo", "joinCrash");
    $(".joinCrash").html("Сделать ставку");
}

if (m.type == "crbet") {
    addCrashBet(m.bet);
}

if (m.type == "betCrashWin") {
    // Проверяем, было ли уже обработано это событие
    if (processedEvents[m.id]) {
        return; // Пропускаем, если уже обрабатывали
    }
    
    // Помечаем событие как обработанное
    processedEvents[m.id] = true;
    
    const betItem = $('.bet-item.'+m.id);
    const lastSpan = betItem.find('span:last');
    
    // Проверяем, не добавлен ли уже выигрыш
    if (!lastSpan.text().includes('x'+parseFloat(m.cashout).toFixed(2))) {
        lastSpan.after('<span style="color: #4bb543; margin-left: 5px;">↑'+parseInt(m.profit)+' <img src="assets/images/coin.png" width="22" style="vertical-align: -2px;">  (x'+parseFloat(m.cashout).toFixed(2)+')</span>');
    }
}

if (m.type == "betCrashLose") {
    $(".crbetlist ." + m.id).css("color", "red");
}
if (m.type == "btnCrashWin") {
	notify('success', "Вы выиграли <b>"+parseInt(m.amount)+"</b> монеток!");
               if (localStorage.getItem('sounds') === 'true') {
                  var Sound1 = new Audio('assets/sounds/win.mp3?v=5');
                  Sound1.currentTime = 0; // сбросить воспроизведение с начала
	              Sound1.volume = 0.5;    // 30% громкости
                  Sound1.play().catch(err => console.error("Ошибка воспроизведения:", err));
               }		
	$(".joinCrash").prop('disabled', true);
    $(".joinCrash").html("Выведено " + parseInt(m.amount)).attr("data-todo", "joinCrash");
}

if(m.type == "crbetconfirm"){
   $(".joinCrash").html('Ставка принята!').prop('disabled', true);
}

if (m.type == "btnCrashCashout" && USER_ID == m.user) {
    $(".joinCrash").html("Забрать " + parseInt(m.amount)).attr("data-todo", "withdraw");
}

if (m.type == "loadCrashHistory") {
    for (let i = 0; i < m.arr.length; i++) {
        console.log(m.arr);
        const parts = m.arr[i].split(".");
        const value = parts.slice(0, 2).join("."); // Берем первые две части
        const extension = parts.pop(); // Последняя часть
        addHistCrash(value, extension);
    }
}	
	if(m.type == "technicalWorks"){
	   $(".preloader-spinner").attr('class', '').html('<i class="fa-solid fa-gears fa-2x" style="color:#00d97e"></i>');
	   $(".preloader-text").html(m.text);
	}
	if(m.type == "refWithdrawSuccess"){
	   updateBalance(m.new_balance);
	   $("#refAvailable").html(0);
	   notify('success', m.message);
	}
	if(m.type == "checkX50"){
	   modal('verifyX50');
	   $("#hashCheckX50").val(m.hash);
	   $("#resultCheckX50").val(m.coeff);
	   $("#saltCheckX50").val(m.salt);
	}
	if(m.type == "checkCrash"){
	   modal('verifyCrash');
	   $("#hashCheckCrash").val(m.hash);
	   $("#resultCheckCrash").val(m.coeff);
	   $("#saltCheckCrash").val(m.salt);
	}	
	if(m.type == "setTimesX50"){
	   $("#status-x50").html(m.text);
	}
if (m.type == "getHistory50") {
    // Проверяем, что history существует и является массивом
    if (Array.isArray(m.history)) {
        // Очищаем текущую историю на клиенте
        $(".x50-history").empty();
        
        // Добавляем все элементы истории (в правильном порядке)
        m.history.forEach(item => {
			addHistX50(item.game_id, item.coeff);
        });
    }
}
if (m.type == "getHistoryCrash" && Array.isArray(m.history)) {
    $("#crHist").empty();
    
    const uniqueGames = new Map();
    
    m.history.forEach(item => {
		console.log(item);
        // СТРОГАЯ проверка - только числа и только валидные
        if (typeof item.game_id !== 'number' || isNaN(item.game_id) || item.game_id <= 0) {
            console.log('Skipping invalid game_id in history:', item.game_id);
            return;
        }
        // Добавляем только уникальные game_id
        if (!uniqueGames.has(item.game_id)) {
            uniqueGames.set(item.game_id, item);
        }
    });
    // Добавляем уникальные игры в историю
    uniqueGames.forEach((item, game_id) => {
        addHistCrash(item.crashAt, game_id);
    });
}
if (m.type == "addBetX50") {
    var bet_info = m.bet;

    var $list = $(".x" + bet_info.where + " .bet-list");

    // Скрываем "нет ставок"
    $(".x" + bet_info.where + " .no-bets").hide();

    // Добавляем элемент в конец (временная вставка)
    $list.append(
        '<div class="bet-item">' +
        '<span class="nickname-x50">' + bet_info.name + '</span> ' +
        '<span class="amount">' + bet_info.amount + ' <img src="assets/images/coin.png" width="22" style="vertical-align: -2px;"></span>' +
        '</div>'
    );

    // Сортируем по суммам (по убыванию)
    var $items = $list.children(".bet-item");
    $items.sort(function(a, b) {
        var amountA = parseFloat($(a).find(".amount").text()) || 0;
        var amountB = parseFloat($(b).find(".amount").text()) || 0;
        return amountB - amountA; // больше → выше
    });

    // Переставляем отсортированные элементы в DOM
    $list.html($items);

    // Обновляем общий total
    var amounts_total = $("#bets_total_x" + bet_info.where).text();
    var number_amounts_total = Number(amounts_total);
    number_amounts_total += bet_info.amount;
    $("#bets_total_x" + bet_info.where).html(parseInt(number_amounts_total));
}

	if(m.type == "resetX50"){
	   $(".x2 .bet-list").html('');
	   $(".x3 .bet-list").html('');
	   $(".x5 .bet-list").html('');
	   $(".x50 .bet-list").html('');
	   $("#bets_total_x2").html(0);
	   $("#bets_total_x3").html(0);
	   $("#bets_total_x5").html(0);
	   $("#bets_total_x50").html(0);
	   $(".no-bets").show();
	}
if (m.type == "rollX50") {
	
	currentRollData = m;
    startOrSyncX50Wheel();
}
if ("playMines" === m.type) {
    if (1 === m.win) {
		playTileSound();
const scrollContainer = document.querySelector('.scroll-container');
const activeCoef = document.querySelector('.coef.active');

        // Обработка выигрышного случая
        $('button[onclick="cashoutMines()"]').html("Забрать " + parseInt(m.currentAmount));
        $('.cell[id="' + m.tile + '"]')
            .removeClass("w-tile")
			.addClass("gem");
        
        // Обновление счетчиков
        var remainingCells = parseInt($("#goodmines").text());
        remainingCells -= 1;
        $("#goodmines").html(remainingCells);
        $("#curcoeffmines").html(parseFloat(m.current_coeff).toFixed(2) + "x");
        $("#nextcoeffmines").html(parseFloat(m.next_coeff).toFixed(2) + "x");
		var step = m.steps;
		$(".coef").removeClass("active");
		$('.coef[id="'+step+'"]').addClass("active");
if (activeCoef && scrollContainer) {
    activeCoef.scrollIntoView({
        behavior: 'smooth',
        inline: 'center', // или 'start', 'end' - в зависимости от нужного выравнивания
        block: 'nearest' // для горизонтального скролла обычно не важно
    });
}				
		$("#current-profit-mines").val(parseInt(m.currentAmount-m.bet));
		$("#current-coeff-mines").html(parseFloat(m.current_coeff).toFixed(2));
		const remainingSafeCells = 25 - m.mines - m.steps;
		$("#gems-current").val(remainingSafeCells);
        
        // Проверка последней клетки
        if (1 === m.last_kletka) {
            $("#crmines").prop("disabled", true);
            setTimeout(function() {
                cashoutMines();
            }, 900);
        }
    } else {
var scrollContainer = document.querySelector('.scroll-container');
if (scrollContainer) {
    scrollContainer.scrollLeft = 0; // Прокрутка в начало
}		
	$(".block-mines-info").hide();
	$(".coef").removeClass("active");
    $('.cell[id="' + m.tile + '"]')
        .removeClass("w-tile")
        .addClass("bomb");		
        // Обработка проигрышного случая
        $("#crmines").prop("disabled", true);
        $("#automines").prop("disabled", true);
		$("#mineRange").prop('disabled', false);
        
// Берём массив бомб из ответа сервера
const loseTiles = m.resultMines.split("|");

// Помечаем каждую как бомбу
loseTiles.forEach(tileId => {
    $('.cell[id="' + tileId + '"]')
        .removeClass("w-tile")
        .addClass("bomb");
});
	$("#minesHash").html(m.hash);
	$("#minesResultCheck").html(m.resultMines);
	$("#minesSalt").html(m.salt);
	$("#mines_result_span").show();
	$("#mines_salt_span").show();
	$("#mines_check_span").show();

// Все оставшиеся клетки (кроме бомб) делаем "gem"
$('.cell:not(.bomb)').each(function() {
    $(this)
        .removeClass("w-tile")
        .addClass("gem");
});

$("#verifyBtnMines").prop('disabled', false);
$("#verifyBtnMines").html('<i class="fa-solid fa-shield-halved"></i>');
$("#verifyBtnMines").attr("onclick", "openCheck('Mines', '"+m.hash+"', '"+m.salt+"', '"+m.resultMines+"')");
        
        // Сброс игры через 1.2 секунды
            // Сброс кнопки
            $('button[onclick="cashoutMines()"]')
                .html("Сделать ставку")
                .attr("onclick", "createMines()")
				.prop('disabled', false);
    }
}	
if ("cashoutMines" === m.type) {
    // Обновляем баланс
var scrollContainer = document.querySelector('.scroll-container');
if (scrollContainer) {
    scrollContainer.scrollLeft = 0; // Прокрутка в начало
}	
if (localStorage.getItem('sounds') === 'true') {
    var Sound1 = new Audio('assets/sounds/win.mp3?v=4');
    Sound1.currentTime = 0; // сбросить воспроизведение с начала
	Sound1.volume = 0.5;    // 30% громкости
    Sound1.play().catch(err => console.error("Ошибка воспроизведения:", err));
}		
// Берём массив бомб из ответа сервера
const loseTiles = m.resultMines.split("|");

// Помечаем каждую как бомбу
loseTiles.forEach(tileId => {
    $('.cell[id="' + tileId + '"]')
        .removeClass("w-tile")
        .addClass("bomb");
});
$('.cell:not(.bomb)').each(function() {
    $(this)
        .removeClass("w-tile")
        .addClass("gem");
});
    notify('success', "Вы выиграли <b>"+parseInt(m.win_sum)+"</b> монеток!");
	$(".coef").removeClass("active");	
    updateBalance(m.newbalance);
    $(".win-popup").show();
	$("#mineRange").prop('disabled', false);
	$(".block-mines-info").hide();
	$("#popup-win-amount").html(parseInt(m.win_sum));
	$("#popup-multiplier").html(parseFloat(m.coeff).toFixed(2));
    // Сбрасываем коэффициенты
    $("#curcoeffmines").html("1.00x");
    $("#nextcoeffmines").html("1.00x");
	$("#minesCheck").attr("onclick", "minesCheck("+m.game_id+")");
	
	$("#verifyBtnMines").prop('disabled', false);
    $("#verifyBtnMines").html('<i class="fa-solid fa-shield-halved"></i>');
    $("#verifyBtnMines").attr("onclick", "openCheck('Mines', '"+m.hash+"', '"+m.salt+"', '"+m.resultMines+"')");
    
    // Обновляем кнопку
    $('button[onclick="cashoutMines()"]')
        .html("Сделать ставку")
        .attr("onclick", "createMines()");
    
    // Сбрасываем счетчики
    $("#goodmines").html("...");
    $("#badmines").html("...");
    
    // Обновляем хеш и состояние кнопок
    //$("#hashMines").html(m.hash);
    $("#crmines").prop("disabled", false);
    $("#automines").prop("disabled", true);
}
if (m.type === "activeMines") {
	$("#verifyBtnMines").prop('disabled', true);
    $("#verifyBtnMines").html('<i class="fa-solid fa-spinner"></i>');	
	$("#mineRange").prop('disabled', true);
    // Установка значений
    $("#betMines").val(parseInt(m.bet));
	$(".block-mines-info").show();
		generateCoefficients(m.mines);
		var step = m.steps;
		$(".coef").removeClass("active");
		$('.coef[id="'+step+'"]').addClass("active");	
	$("#current-coeff-mines").html(parseFloat(m.current_coeff).toFixed(2));
	$("#bombs-current").val(m.mines);
	const remainingSafeCells = 25 - m.mines - m.steps;
	$("#gems-current").val(remainingSafeCells);
	$("#current-profit-mines").val(parseInt(m.currentAmount-m.bet));
    $("#curcoeffmines").html(parseFloat(m.current_coeff).toFixed(2) + "x");
    $("#nextcoeffmines").html(parseFloat(m.next_coeff).toFixed(2) + "x");
    $("#crmines")
        .attr("onclick", "cashoutMines()")
        .html("Забрать " + parseInt(m.currentAmount));

    // Отображение активных плиток
    const tiles = m.tiles.split("|");
    for (let i = 0; i < tiles.length; i++) {
        const tileId = tiles[i];
        const tileElement = $('.w-tile[id="' + tileId + '"]');
        tileElement
            .removeClass("w-tile")
            .addClass("gem");
    }
}
	
	if(m.type == "updateBalance"){
	   updateBalance(parseInt(m.balance));
	}
    if(m.type == "transactionsHistory"){
	   $(".transactions-list").html(m.html);
	}
	if(m.type == "cubeResult"){
	   $('.place-bet-button').prop('disabled', true);
	   $("#verifyBtnDice").html('<i class="fa-solid fa-spinner"></i>');
	   $("#diceCheck").attr("onclick", "diceCheck("+m.gameId+")");
	   sendDice_animation(m.cubeResult);
	   updateBalance(parseInt(m.oldBalance));
	   setTimeout(function(){ 
		   $("#verifyBtnDice").html('<i class="fa-solid fa-shield-halved"></i>');
		   $("#verifyBtnDice").attr("onclick", "openCheck('Cube', '"+m.hash+"', '"+m.salt+"', '"+m.cubeResult+"')");
		   if(m.win){
			   notify('success', "Вы выиграли <b>"+parseInt(m.winAmount+m.userBet)+"</b> монеток!");
               if (localStorage.getItem('sounds') === 'true') {
                  var Sound1 = new Audio('assets/sounds/win.mp3?v=5');
                  Sound1.currentTime = 0; // сбросить воспроизведение с начала
	              Sound1.volume = 0.5;    // 30% громкости
                  Sound1.play().catch(err => console.error("Ошибка воспроизведения:", err));
               }					   
		   }
		   $('.place-bet-button').prop('disabled', false);
		   updateBalance(parseInt(m.newBalance));
	   }, 3100);
	}		
	if(m.type == "newMines"){
	$("#verifyBtnMines").prop('disabled', true);
    $("#verifyBtnMines").html('<i class="fa-solid fa-spinner"></i>');
	$("#mineRange").prop('disabled', true);
var scrollContainer = document.querySelector('.scroll-container');
if (scrollContainer) {
    scrollContainer.scrollLeft = 0; // Прокрутка в начало
}		
			$("#minesCheck").attr("onclick", "minesCheck("+m.game_id+")");
            $("#crmines").prop("disabled", false);
            //$("#hashMines").html(m.hashMines);
            $("#goodmines").html("...");
            $("#badmines").html("...");
            
            // Сброс всех клеток
            $(".cell")
                .removeClass("bomb")
                .removeClass("gem")
                .addClass("w-tile");
            
            // Сброс коэффициентов
            $("#curcoeffmines").html("1.00x");
            $("#nextcoeffmines").html("1.00x");
            		
	   $(".block-mines-info").show();
	   $("#current-coeff-mines").html("1.00");
	   $("#current-profit-mines").val("0");
	   $("#bombs-current").val(m.mines);
	   var free = 25 - m.mines;
	   $("#gems-current").val(free);
	   $(".win-popup").hide();
	   $('button[onclick="createMines()"]').html('Забрать '+parseInt(m.bet)+'').attr("onclick", "cashoutMines()");
	   updateBalance(m.newbalance);
	}
	if(m.type == "alert"){
	   notify(m.type_alert, m.alert_message);
	   if(m.sound) {
		  if (localStorage.getItem('sounds') === 'true') {
             const Sound = new Audio('assets/sounds/' + m.sound + '?v=1');
             Sound.currentTime = 0; // сбросить воспроизведение с начала
		     Sound.volume = 0.5;    // 30% громкости
             Sound.play().catch(err => console.error("Ошибка воспроизведения:", err));
		  }		  
	   }
	   if(m.captcha) {
	      grecaptcha.reset();
	   }
	}
}
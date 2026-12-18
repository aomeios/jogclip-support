(function () {
  var SUPPORTED = ["zh", "en", "ja", "ko", "es"];
  var SUPPORT_EMAIL = "aomeios.support@gmail.com";

  function parseQueryLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get("lang") || "").toLowerCase();
      if (q.indexOf("zh") === 0) return "zh";
      if (q.indexOf("ja") === 0) return "ja";
      if (q.indexOf("ko") === 0) return "ko";
      if (q.indexOf("es") === 0) return "es";
      if (q.indexOf("en") === 0) return "en";
    } catch (_) {}
    return null;
  }

  function detectPreferredLang() {
    var q = parseQueryLang();
    if (q) return q;
    try {
      var saved = localStorage.getItem("jogclip_site_lang");
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh";
    if (nav.indexOf("ja") === 0) return "ja";
    if (nav.indexOf("ko") === 0) return "ko";
    if (nav.indexOf("es") === 0) return "es";
    return "en";
  }

  var htmlEl = document.documentElement;
  var pageName = htmlEl.getAttribute("data-page") || "index";
  var pageLang = htmlEl.getAttribute("data-page-lang") || "en";
  var isRootGateway = htmlEl.getAttribute("data-root-gateway") === "true";

  var explicitLang = parseQueryLang();
  if (isRootGateway) {
    var target = detectPreferredLang();
    if (explicitLang) {
      try { localStorage.setItem("jogclip_site_lang", explicitLang); } catch (_) {}
    }
    if (target === "zh" || target === "ja" || target === "ko" || target === "es" || explicitLang === "en") {
      window.location.replace("./" + target + "/" + pageName + ".html" + (window.location.hash || ""));
      return;
    }
  } else if (explicitLang && explicitLang !== pageLang) {
    try { localStorage.setItem("jogclip_site_lang", explicitLang); } catch (_) {}
    window.location.replace("../" + explicitLang + "/" + pageName + ".html" + (window.location.hash || ""));
    return;
  }

  function buildMailtoHref(lang) {
    var subject, body;
    if (lang === "zh") {
      subject = "[JogClip 支援回報] 問題或建議摘要";
      body = [
        "您好，我需要協助排查以下問題：",
        "",
        "• iOS 版本與裝置型號（如 iOS 18.4 / iPhone 16 Pro）：",
        "• JogClip 版本號（如 1.0.9）：",
        "• 影片格式／解析度（如 iPhone 4K60 HDR / 行車記錄器 MP4）：",
        "• 操作模式與重現步驟：",
        "",
        "---",
        "[隱私確認] 信中未夾帶未遮罩個人敏感資料或私密原片。"
      ].join("\n");
    } else if (lang === "ja") {
      subject = "[JogClip サポート] お問い合わせ件名";
      body = [
        "以下の内容についてサポートをお願いします：",
        "",
        "・iOS バージョンと端末モデル（例：iOS 18.4 / iPhone 16 Pro）：",
        "・JogClip バージョン（例：1.0.9）：",
        "・動画形式・解像度（例：4K60 HDR / ドラレコ MP4）：",
        "・操作モードと再現手順：",
        "",
        "---",
        "[プライバシー確認] 個人情報やプライベート動画本体は添付していません。"
      ].join("\n");
    } else if (lang === "ko") {
      subject = "[JogClip 지원] 문의 제목";
      body = [
        "다음 내용으로 지원을 요청드립니다:",
        "",
        "• iOS 버전 및 기기 모델(예: iOS 18.4 / iPhone 16 Pro):",
        "• JogClip 버전(예: 1.0.9):",
        "• 영상 형식·해상도(예: 4K60 HDR / 블랙박스 MP4):",
        "• 사용 모드 및 재현 단계:",
        "",
        "---",
        "[개인정보 확인] 마스킹되지 않은 개인정보나 원본 영상은 첨부하지 않았습니다."
      ].join("\n");
    } else if (lang === "es") {
      subject = "[JogClip Soporte] Resumen del problema o comentario";
      body = [
        "Hola, necesito ayuda con lo siguiente:",
        "",
        "• Versión de iOS y modelo del dispositivo (p. ej., iOS 18.4 / iPhone 16 Pro):",
        "• Versión de JogClip (p. ej., 1.0.9):",
        "• Formato y resolución del video (p. ej., 4K60 HDR / MP4 de dashcam):",
        "• Modo de uso y pasos para reproducir:",
        "",
        "---",
        "[Privacidad] No adjunto datos personales sin censurar ni el video privado original."
      ].join("\n");
    } else {
      subject = "[JogClip Support] Issue or Feedback Summary";
      body = [
        "Hello JogClip Support,",
        "",
        "- iOS Version & Device Model (e.g., iOS 18.4 / iPhone 16 Pro):",
        "- JogClip Version (e.g., 1.0.9):",
        "- Source Video Format (e.g., 4K60 Dolby Vision / GoPro HEVC / Dashcam MP4):",
        "- Trim Mode & Steps to Reproduce:",
        "",
        "---",
        "[Privacy Check] No unmasked personal info or private raw video attached."
      ].join("\n");
    }
    return "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function assetPrefix() {
    var attr = htmlEl.getAttribute("data-asset-prefix");
    if (attr) return attr;
    return isRootGateway ? "./assets" : "../assets";
  }

  function initScrollReveal() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) htmlEl.classList.add("js-anim");
    else htmlEl.classList.add("js-anim");
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length || reduced) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("is-visible");
      return;
    }
    if (!("IntersectionObserver" in window)) {
      for (var j = 0; j < nodes.length; j++) nodes[j].classList.add("is-visible");
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    for (var k = 0; k < nodes.length; k++) obs.observe(nodes[k]);
  }

  function initGpsDemo() {
    var box = document.querySelector("[data-gps-demo]");
    if (!box) return;
    function runScan() {
      box.classList.remove("is-scanned");
      void box.offsetWidth;
      box.classList.add("is-scanned");
    }
  setTimeout(runScan, 600);
    var replay = box.querySelector("[data-replay-gps]");
    if (replay) {
      replay.addEventListener("click", function () {
        box.classList.remove("is-scanned");
        requestAnimationFrame(function () {
          requestAnimationFrame(runScan);
        });
      });
    }
  }

  function buildGridSvg() {
    var lines = "";
    var i;
    for (i = 1; i < 16; i++) {
      var pct = (i * 6.25).toFixed(2);
      var w = i === 8 ? "1.6" : (i === 4 || i === 12 ? "1.1" : "0.65");
      var op = i === 8 ? "0.95" : (i === 4 || i === 12 ? "0.7" : "0.42");
      lines += '<line x1="' + pct + '%" y1="0" x2="' + pct + '%" y2="100%" stroke="rgba(255,255,255,' + op + ')" stroke-width="' + w + '"/>';
      lines += '<line x1="0" y1="' + pct + '%" x2="100%" y2="' + pct + '%" stroke="rgba(255,255,255,' + op + ')" stroke-width="' + w + '"/>';
    }
    return '<svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">' + lines + "</svg>";
  }

  function initPlayground() {
    var root = document.getElementById("playground");
    if (!root) return;
    var prefix = assetPrefix();
    var video = root.querySelector("[data-jog-video]");
    if (!video) return;

    var defaultScene = root.getAttribute("data-default-scene") || "sports";
    var state = {
      scene: defaultScene,
      fps: defaultScene === "dance" ? 30 : 60,
      mirror: false,
      slow: false,
      grid: true,
      crosshairsOn: defaultScene === "sports",
      roiOn: true,
      roiMode: "crop",
      roiAnchorOffsetX: 0,
      draggingRoi: false,
      lock: false,
      ab: false,
      wheelDeg: 0,
      draggingWheel: false,
      lastWheelAngle: 0,
      wheelAccum: 0,
      crosshairs: [
        { id: 1, x: 22, y: 38, color: "#f59e0b" },
        { id: 2, x: 48, y: 52, color: "#06b6d4" },
        { id: 3, x: 72, y: 44, color: "#22c55e" },
        { id: 4, x: 35, y: 68, color: "#f43f5e" },
        { id: 5, x: 58, y: 28, color: "#a855f7" },
        { id: 6, x: 78, y: 72, color: "#fb7185" }
      ]
    };

    var frame = root.querySelector(".jog-video-frame");
    var gridLayer = root.querySelector(".jog-grid-overlay");
    var chLayer = root.querySelector(".jog-crosshair-layer");
    var roiLayer = root.querySelector(".jog-roi-layer");
    var roiBox = roiLayer ? roiLayer.querySelector(".jog-roi-box") : null;
    var roiBadge = roiLayer ? roiLayer.querySelector("[data-roi-badge]") : null;
    var hudTime = root.querySelector("[data-hud-time]");
    var hudSpeed = root.querySelector("[data-hud-speed]");
    var hudMirror = root.querySelector("[data-hud-mirror]");
    var hudMode = root.querySelector("[data-hud-mode]");
    var playhead = root.querySelector(".jog-timeline-playhead");
    var abBar = root.querySelector(".jog-timeline-ab");
    var timelineBar = root.querySelector(".jog-timeline-bar");
    var wheel = root.querySelector("[data-jog-wheel]");
    var wheelInner = wheel && wheel.querySelector(".jog-wheel-inner");
    var wheelDot = wheel && wheel.querySelector(".jog-wheel-dot");
    var wheelDelta = wheel && wheel.querySelector(".jog-wheel-delta");
    var wheelReadout = wheel && wheel.querySelector(".jog-wheel-readout");
    var rafId = 0;

    function applyWheelVisual() {
      if (!wheel) return;
      var rot = "rotate(" + state.wheelDeg + "deg)";
      var upright = "rotate(" + (-state.wheelDeg) + "deg)";
      wheel.style.transform = rot;
      if (wheelReadout) wheelReadout.style.transform = upright;
      if (wheelDelta) wheelDelta.style.transform = upright;
    }

    function sceneAssets(scene) {
      return {
        src: prefix + "/demo-" + scene + ".mp4",
        poster: prefix + "/demo-" + scene + "-poster.jpg",
        fps: scene === "dance" ? 30 : 60
      };
    }

    function pad(n, w) {
      var s = String(n);
      while (s.length < w) s = "0" + s;
      return s;
    }

    function formatTimecode(t, fps) {
      var frame = Math.floor(t * fps + 0.0001);
      var sec = t % 60;
      var min = Math.floor(t / 60) % 60;
      var secStr = sec.toFixed(2);
      if (secStr.length < 5) secStr = "0" + secStr;
      return "F" + pad(frame, 3) + " · " + pad(min, 2) + ":" + secStr;
    }

    function hudMirrorLabel(on) {
      if (pageLang === "zh") return on ? "鏡像開" : "鏡像關";
      if (pageLang === "ja") return on ? "ミラーON" : "ミラーOFF";
      if (pageLang === "ko") return on ? "좌우반전 ON" : "좌우반전 OFF";
      if (pageLang === "es") return on ? "Espejo ON" : "Espejo OFF";
      return on ? "Mirror ON" : "Mirror OFF";
    }

    function hudModeLabel() {
      if (state.ab) {
        if (pageLang === "zh") return "A–B 循環";
        if (pageLang === "ja") return "A–Bループ";
        if (pageLang === "ko") return "A–B 구간반복";
        if (pageLang === "es") return "Bucle A–B";
        return "A–B Loop";
      }
      if (state.scene === "dance") {
        if (pageLang === "zh") return "舞蹈 30fps";
        if (pageLang === "ja") return "ダンス 30fps";
        if (pageLang === "ko") return "댄스 30fps";
        if (pageLang === "es") return "Baile 30fps";
        return "Dance 30fps";
      }
      if (pageLang === "zh") return "運動 60fps";
      if (pageLang === "ja") return "スポーツ 60fps";
      if (pageLang === "ko") return "스포츠 60fps";
      if (pageLang === "es") return "Deporte 60fps";
      return "Sports 60fps";
    }

    function applyScene(scene) {
      var a = sceneAssets(scene);
      state.scene = scene;
      state.fps = a.fps;
      if (scene === "sports") state.crosshairsOn = true;
      else state.crosshairsOn = false;
      video.src = a.src;
      video.poster = a.poster;
      video.load();
      syncUi();
    }


    function roiBadgeLabel() {
      if (pageLang === "zh") return state.roiMode === "spotlight" ? "📌 聚光追蹤" : state.roiMode === "mosaic" ? "📌 動態打碼" : "📌 9:16 AI 追蹤";
      if (pageLang === "ja") return state.roiMode === "spotlight" ? "📌 スポットライト追尾" : state.roiMode === "mosaic" ? "📌 モザイク追尾" : "📌 9:16 AI 追尾";
      if (pageLang === "ko") return state.roiMode === "spotlight" ? "📌 스포트라이트 추적" : state.roiMode === "mosaic" ? "📌 모자이크 추적" : "📌 9:16 AI 자동추적";
      if (pageLang === "es") return state.roiMode === "spotlight" ? "📌 FOCO 9:16" : state.roiMode === "mosaic" ? "📌 MOSAICO 9:16" : "📌 9:16 AUTO";
      return state.roiMode === "spotlight" ? "📌 9:16 SPOTLIGHT" : state.roiMode === "mosaic" ? "📌 9:16 MOSAIC" : "📌 9:16 AI TRACK";
    }
    function applyRoiVisual() {
      if (roiLayer) { roiLayer.classList.toggle("is-on", state.roiOn); roiLayer.setAttribute("data-roi-mode", state.roiMode); roiLayer.style.display = state.roiOn ? "" : "none"; }
      if (roiBadge) roiBadge.textContent = roiBadgeLabel();
    }

    function syncUi() {
      if (frame) frame.setAttribute("data-mirror", state.mirror ? "true" : "false");
      if (gridLayer) {
        gridLayer.classList.toggle("is-on", state.grid);
        gridLayer.style.display = state.grid ? "" : "none";
      }
      if (chLayer) {
        chLayer.classList.toggle("is-on", state.crosshairsOn);
        chLayer.classList.toggle("is-locked", state.lock);
        chLayer.style.display = state.crosshairsOn ? "" : "none";
      }
      if (hudSpeed) hudSpeed.textContent = state.slow ? "0.5x" : "1.0x";
      if (hudMirror) hudMirror.textContent = hudMirrorLabel(state.mirror);
      if (hudMode) hudMode.textContent = hudModeLabel();
      if (abBar) abBar.classList.toggle("is-on", state.ab);
      video.playbackRate = state.slow ? 0.5 : 1;
      var pills = root.querySelectorAll(".jog-pill");
      for (var pi = 0; pi < pills.length; pi++) {
        var key = pills[pi].getAttribute("data-toggle-mirror") !== null ? "mirror"
          : pills[pi].getAttribute("data-toggle-slow") !== null ? "slow"
          : pills[pi].getAttribute("data-toggle-grid") !== null ? "grid"
          : pills[pi].getAttribute("data-toggle-crosshairs") !== null ? "crosshairsOn"
          : pills[pi].getAttribute("data-toggle-lock") !== null ? "lock"
          : pills[pi].getAttribute("data-toggle-roi") !== null ? "roiOn"
          : pills[pi].getAttribute("data-toggle-ab") !== null ? "ab" : null;
        if (key) pills[pi].classList.toggle("active", !!state[key]);
      }
      var tabs = root.querySelectorAll("[data-demo-scene]");
      for (var ti = 0; ti < tabs.length; ti++) {
        tabs[ti].classList.toggle("active", tabs[ti].getAttribute("data-demo-scene") === state.scene);
      }
      renderCrosshairs();
      applyRoiVisual();
      applyWheelVisual();
    }

    function displayX(x) {
      return state.mirror ? 100 - x : x;
    }

    function crosshairSvg(color, id) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="' + color + '" stroke-width="2"/><line x1="12" y1="2" x2="12" y2="22" stroke="' + color + '" stroke-width="2"/><line x1="2" y1="12" x2="22" y2="12" stroke="' + color + '" stroke-width="2"/><text x="12" y="16" text-anchor="middle" fill="' + color + '" font-size="7" font-weight="bold">' + id + "</text></svg>";
    }

    function renderCrosshairs() {
      if (!chLayer) return;
      chLayer.innerHTML = "";
      for (var ci = 0; ci < state.crosshairs.length; ci++) {
        var ch = state.crosshairs[ci];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "jog-crosshair";
        btn.tabIndex = -1;
        btn.setAttribute("data-ch-id", String(ch.id));
        btn.style.left = displayX(ch.x) + "%";
        btn.style.top = ch.y + "%";
        btn.innerHTML = crosshairSvg(ch.color, ch.id);
        chLayer.appendChild(btn);
      }
    }

    function stepFrame(delta) {
      var dt = 1 / state.fps;
      video.pause();
      video.currentTime = Math.max(0, Math.min(video.duration || 4, video.currentTime + delta * dt));
      state.wheelDeg += delta * 10;
      applyWheelVisual();
      if (wheelDelta) wheelDelta.textContent = (delta > 0 ? "+" : "") + delta + "F";
    }

    function onWheelAngle(clientX, clientY) {
      if (!wheel) return;
      var rect = wheel.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      return Math.atan2(clientY - cy, clientX - cx);
    }

    function hudTick() {
      if (!video.duration) {
        rafId = requestAnimationFrame(hudTick);
        return;
      }
      var t = video.currentTime;
      if (state.ab) {
        var a = video.duration * 0.2;
        var b = video.duration * 0.65;
        if (t >= b) video.currentTime = a;
      }
      if (roiBox && roiLayer && state.roiOn) {
        var dur = video.duration || 4;
        var phase = (video.currentTime % dur) / dur;
        var autoX = state.scene === "sports" ? (45 + 11 * Math.sin(phase * Math.PI * 2)) : (51 - 12 * Math.sin(phase * Math.PI * 2));
        var finalX = Math.max(18, Math.min(82, displayX(autoX) + state.roiAnchorOffsetX));
        roiBox.style.left = finalX + "%";
      }
      if (hudTime) hudTime.textContent = formatTimecode(t, state.fps);
      if (playhead) playhead.style.left = (t / video.duration) * 100 + "%";
      rafId = requestAnimationFrame(hudTick);
    }

    if (gridLayer) gridLayer.innerHTML = buildGridSvg();

    var sceneBtns = root.querySelectorAll("[data-demo-scene]");
    for (var si = 0; si < sceneBtns.length; si++) {
      sceneBtns[si].addEventListener("click", function () {
        applyScene(this.getAttribute("data-demo-scene"));
      });
    }

    function bindToggle(attr, key) {
      var el = root.querySelector("[" + attr + "]");
      if (!el) return;
      el.addEventListener("click", function () {
        state[key] = !state[key];
        syncUi();
      });
    }
    bindToggle("data-toggle-mirror", "mirror");
    bindToggle("data-toggle-slow", "slow");
    bindToggle("data-toggle-grid", "grid");
    bindToggle("data-toggle-crosshairs", "crosshairsOn");
    bindToggle("data-toggle-lock", "lock");
    bindToggle("data-toggle-ab", "ab");
    var roiToggle = root.querySelector("[data-toggle-roi]");
    if (roiToggle) roiToggle.addEventListener("click", function () { state.roiOn = !state.roiOn; syncUi(); });
    var roiCycle = root.querySelector("[data-cycle-roi-mode]");
    if (roiCycle) roiCycle.addEventListener("click", function () {
      state.roiOn = true;
      state.roiMode = state.roiMode === "crop" ? "spotlight" : state.roiMode === "spotlight" ? "mosaic" : "crop";
      syncUi();
    });
    if (roiBox && frame) {
      var roiDragStartX = 0; var roiDragStartOffset = 0;
      roiBox.addEventListener("pointerdown", function (e) {
        state.draggingRoi = true; roiDragStartX = e.clientX; roiDragStartOffset = state.roiAnchorOffsetX;
        if (roiBox.setPointerCapture) { try { roiBox.setPointerCapture(e.pointerId); } catch (_) {} }
        e.preventDefault();
      });
      roiBox.addEventListener("pointermove", function (e) {
        if (!state.draggingRoi) return;
        var rect = frame.getBoundingClientRect();
        var deltaPct = rect.width ? ((e.clientX - roiDragStartX) / rect.width) * 100 : 0;
        state.roiAnchorOffsetX = Math.max(-28, Math.min(28, roiDragStartOffset + deltaPct));
      });
      function endRoiDrag() { state.draggingRoi = false; }
      roiBox.addEventListener("pointerup", endRoiDrag);
      roiBox.addEventListener("pointercancel", endRoiDrag);
    }

    var playBtn = root.querySelector("[data-toggle-play]");
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (video.paused) video.play(); else video.pause();
      });
    }
    var stepBtns = root.querySelectorAll("[data-step-frame]");
    for (var st = 0; st < stepBtns.length; st++) {
      stepBtns[st].addEventListener("click", function () {
        stepFrame(parseInt(this.getAttribute("data-step-frame"), 10));
      });
    }

    if (timelineBar) {
      function scrub(clientX) {
        var rect = timelineBar.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        if (video.duration) video.currentTime = p * video.duration;
      }
      timelineBar.addEventListener("click", function (e) { scrub(e.clientX); });
      timelineBar.addEventListener("pointerdown", function (e) {
        timelineBar.setPointerCapture(e.pointerId);
        scrub(e.clientX);
        function move(ev) { scrub(ev.clientX); }
        function up() {
          timelineBar.removeEventListener("pointermove", move);
          timelineBar.removeEventListener("pointerup", up);
        }
        timelineBar.addEventListener("pointermove", move);
        timelineBar.addEventListener("pointerup", up);
      });
    }

    if (wheel) {
      wheel.addEventListener("pointerdown", function (e) {
        state.draggingWheel = true;
        state.lastWheelAngle = onWheelAngle(e.clientX, e.clientY);
        state.wheelAccum = 0;
        wheel.setPointerCapture(e.pointerId);
        video.pause();
      });
      wheel.addEventListener("pointermove", function (e) {
        if (!state.draggingWheel) return;
        var ang = onWheelAngle(e.clientX, e.clientY);
        var delta = ang - state.lastWheelAngle;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        state.lastWheelAngle = ang;
        state.wheelDeg += delta * (180 / Math.PI);
        state.wheelAccum += delta * (180 / Math.PI);
        while (Math.abs(state.wheelAccum) >= 10) {
          stepFrame(state.wheelAccum > 0 ? 1 : -1);
          state.wheelAccum += state.wheelAccum > 0 ? -10 : 10;
        }
        if (wheelDelta) wheelDelta.textContent = state.wheelAccum >= 0 ? "+1F" : "-1F";
        applyWheelVisual();
      });
      wheel.addEventListener("pointerup", function () { state.draggingWheel = false; });
      wheel.addEventListener("wheel", function (e) {
        e.preventDefault();
        video.pause();
        stepFrame(e.deltaY > 0 ? 1 : -1);
      }, { passive: false });
    }

    if (chLayer) {
      var dragCh = null;
      chLayer.addEventListener("pointerdown", function (e) {
        var btn = e.target.closest(".jog-crosshair");
        if (!btn || state.lock || !state.crosshairsOn) return;
        dragCh = parseInt(btn.getAttribute("data-ch-id"), 10);
        btn.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      chLayer.addEventListener("pointermove", function (e) {
        if (!dragCh || !frame) return;
        var rect = frame.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        x = Math.max(2, Math.min(98, x));
        y = Math.max(2, Math.min(98, y));
        var storeX = state.mirror ? 100 - x : x;
        for (var di = 0; di < state.crosshairs.length; di++) {
          if (state.crosshairs[di].id === dragCh) {
            state.crosshairs[di].x = storeX;
            state.crosshairs[di].y = y;
            break;
          }
        }
        renderCrosshairs();
      });
      chLayer.addEventListener("pointerup", function () { dragCh = null; });
    }

    applyScene(defaultScene);

    if ("IntersectionObserver" in window) {
      var visObs = new IntersectionObserver(function (entries) {
        var vis = entries[0] && entries[0].isIntersecting;
        if (vis) video.play().catch(function () {});
        else video.pause();
      }, { threshold: 0.35 });
      visObs.observe(root);
    } else {
      video.play().catch(function () {});
    }

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(hudTick);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var langLinks = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < langLinks.length; i++) {
      langLinks[i].addEventListener("click", function () {
        var chosen = this.getAttribute("data-set-lang");
        if (SUPPORTED.indexOf(chosen) !== -1) {
          try { localStorage.setItem("jogclip_site_lang", chosen); } catch (_) {}
        }
      });
    }

    var mailBtns = document.querySelectorAll("[data-mailto-template]");
    var href = buildMailtoHref(pageLang);
    for (var j = 0; j < mailBtns.length; j++) {
      mailBtns[j].setAttribute("href", href);
    }

    var copyBtns = document.querySelectorAll("[data-copy-email]");
    var toast = document.getElementById("copy-toast");
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(SUPPORT_EMAIL);
        }
        if (toast) {
          toast.classList.add("show");
          setTimeout(function () { toast.classList.remove("show"); }, 2200);
        }
      });
    }

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        var q = this.value.trim().toLowerCase();
        var items = document.querySelectorAll("details.faq-item");
        for (var k = 0; k < items.length; k++) {
          var text = items[k].textContent.toLowerCase();
          items[k].style.display = (!q || text.indexOf(q) !== -1) ? "" : "none";
        }
      });
    }

    var androidModal = document.getElementById("android-modal");
    var lastModalTrigger = null;
    function openAndroidModal(trigger) {
      if (!androidModal) return;
      lastModalTrigger = trigger || document.activeElement;
      androidModal.classList.add("open");
      androidModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      var closeBtn = androidModal.querySelector("[data-close-android-modal]");
      if (closeBtn) closeBtn.focus();
    }
    function closeAndroidModal() {
      if (!androidModal || !androidModal.classList.contains("open")) return;
      androidModal.classList.remove("open");
      androidModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") lastModalTrigger.focus();
    }
    if (androidModal) {
      var openBtns = document.querySelectorAll("[data-open-android-modal]");
      for (var m = 0; m < openBtns.length; m++) {
        openBtns[m].addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          openAndroidModal(this);
        });
      }
      var closeBtns = androidModal.querySelectorAll("[data-close-android-modal]");
      for (var x = 0; x < closeBtns.length; x++) {
        closeBtns[x].addEventListener("click", closeAndroidModal);
      }
      androidModal.addEventListener("click", function (e) {
        if (e.target === androidModal) closeAndroidModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && androidModal.classList.contains("open")) closeAndroidModal();
      });
    }

    if (window.location.hash) {
      try {
        var targetFaq = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        if (targetFaq && targetFaq.tagName && targetFaq.tagName.toLowerCase() === "details") {
          targetFaq.setAttribute("open", "open");
        }
      } catch (_) {}
    }

    initScrollReveal();
    initGpsDemo();
    initPlayground();
  });
})();
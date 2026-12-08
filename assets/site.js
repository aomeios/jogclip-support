(function () {
  var SUPPORTED = ["zh", "en", "ja"];
  var SUPPORT_EMAIL = "aomeios.support@gmail.com";

  function parseQueryLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get("lang") || "").toLowerCase();
      if (q.indexOf("zh") === 0) return "zh";
      if (q.indexOf("ja") === 0) return "ja";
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
    if (target === "zh" || target === "ja" || explicitLang === "en") {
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
        "• JogClip 版本號（如 1.0.0）：",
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
        "・JogClip バージョン（例：1.0.0）：",
        "・動画形式・解像度（例：4K60 HDR / ドラレコ MP4）：",
        "・操作モードと再現手順：",
        "",
        "---",
        "[プライバシー確認] 個人情報やプライベート動画本体は添付していません。"
      ].join("\n");
    } else {
      subject = "[JogClip Support] Issue or Feedback Summary";
      body = [
        "Hello JogClip Support,",
        "",
        "- iOS Version & Device Model (e.g., iOS 18.4 / iPhone 16 Pro):",
        "- JogClip Version (e.g., 1.0.0):",
        "- Source Video Format (e.g., 4K60 Dolby Vision / GoPro HEVC / Dashcam MP4):",
        "- Trim Mode & Steps to Reproduce:",
        "",
        "---",
        "[Privacy Check] No unmasked personal info or private raw video attached."
      ].join("\n");
    }
    return "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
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
      var targetFaq = document.querySelector(window.location.hash);
      if (targetFaq && targetFaq.tagName && targetFaq.tagName.toLowerCase() === "details") {
        targetFaq.setAttribute("open", "open");
      }
    }
  });
})();

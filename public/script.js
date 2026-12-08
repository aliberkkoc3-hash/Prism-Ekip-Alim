let currentLang = "tr";
let langData = {};
let roleQuestionsData = {};

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [langRes, qRes] = await Promise.all([
      fetch("data/lang.json"),
      fetch("data/questions.json")
    ]);
    if (langRes.ok) langData = await langRes.json();
    if (qRes.ok) roleQuestionsData = await qRes.json();
  } catch (error) {
    console.error("Dil veya soru dosyaları yüklenemedi:", error);
  }

  initLanguageSwitcher();
  initFormLogic();
  initArrowInteractive();

  const browserLang = (navigator.language || "tr").slice(0, 2).toLowerCase();
  if (["tr", "en", "es"].includes(browserLang) && browserLang !== "tr") {
    currentLang = browserLang;
    document.getElementById("selectedLanguageInput").value = currentLang;
    document.querySelectorAll(".lang-btn").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-lang") === currentLang);
    });
    applyLanguage(currentLang);
  }
});

function initLanguageSwitcher() {
  const langBtns = document.querySelectorAll(".lang-btn");
  const langInput = document.getElementById("selectedLanguageInput");

  langBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-lang");
      if (selected === currentLang) return;

      currentLang = selected;
      if (langInput) langInput.value = currentLang;

      langBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      applyLanguage(currentLang);

      // Eğer o an açık bir dinamik rol formu varsa onu da yeni dilde yeniden çiz
      const deptSelect = document.getElementById("departmentSelect");
      const dynamicContainer = document.getElementById("dynamicRoleContainer");
      if (deptSelect && deptSelect.value) {
        renderDynamicQuestions(deptSelect.value, dynamicContainer);
      }
    });
  });
}

function applyLanguage(lang) {
  const dict = langData[lang];
  if (!dict) return;

  // 1. Ana kutuda neon flaş patlat
  const container = document.querySelector(".container");
  if (container) {
    container.classList.remove("beat-flash");
    void container.offsetWidth;
    container.classList.add("beat-flash");
  }

  // 2. Üstteki 4 oku soldan sağa sırayla vurdur
  const arrows = document.querySelectorAll(".arrow");
  arrows.forEach((arrow, i) => {
    setTimeout(() => {
      arrow.style.transform = "scale(1.35) rotate(-8deg)";
      setTimeout(() => { arrow.style.transform = ""; }, 130);
    }, i * 45);
  });

  // 3. Metinleri yukarıdan aşağıya dalga (cascade) halinde değiştir
  const textElements = document.querySelectorAll("[data-i18n]");
  textElements.forEach((el, index) => {
    const key = el.getAttribute("data-i18n");
    if (!dict[key]) return;

    setTimeout(() => {
      el.textContent = dict[key];
      el.classList.remove("text-pop");
      void el.offsetWidth;
      el.classList.add("text-pop");
    }, Math.min(index * 12, 220));
  });

  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const key = el.getAttribute("data-i18n-ph");
    if (dict[key]) el.placeholder = dict[key];
  });

  document.querySelectorAll("[data-i18n-label]").forEach(el => {
    const key = el.getAttribute("data-i18n-label");
    if (dict[key]) el.label = dict[key];
  });

  updateMusicButtonText();
}

function initArrowInteractive() {
  const arrows = document.querySelectorAll(".arrow");
  arrows.forEach(arrow => {
    arrow.addEventListener("click", () => {
      arrow.style.transform = "scale(1.35)";
      setTimeout(() => {
        arrow.style.transform = "";
      }, 150);
    });
  });
}

function initFormLogic() {
  const departmentSelect = document.getElementById("departmentSelect");
  const dynamicContainer = document.getElementById("dynamicRoleContainer");
  const form = document.getElementById("prismForm");
  const submitBtn = document.getElementById("submitBtn");
  const sickOverlay = document.getElementById("sickOverlay");
  const ratingTitle = document.getElementById("ratingTitle");
  const ratingMessage = document.getElementById("ratingMessage");
  const closeSickBtn = document.getElementById("closeSickBtn");

  departmentSelect.addEventListener("change", (e) => {
    renderDynamicQuestions(e.target.value, dynamicContainer);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const dict = langData[currentLang] || {};
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = dict.loading_btn || "LOADING SONG...";

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/basvuru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        if (ratingTitle) {
          ratingTitle.textContent = "SICK!!";
          ratingTitle.classList.remove("shit");
        }
        if (ratingMessage) {
          ratingMessage.textContent = dict.sick_msg || "Başvurun ulaştı!";
        }
        sickOverlay.classList.remove("hidden");
        form.reset();
        document.getElementById("selectedLanguageInput").value = currentLang;
        dynamicContainer.innerHTML = "";
        dynamicContainer.classList.add("hidden");
      } else {
        throw new Error(result.message || "Error");
      }
    } catch (error) {
      if (ratingTitle) {
        ratingTitle.textContent = "MISS!!";
        ratingTitle.classList.add("shit");
        ratingMessage.textContent = "Error: " + error.message;
        sickOverlay.classList.remove("hidden");
      } else {
        alert("Error: " + error.message);
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });

  closeSickBtn.addEventListener("click", () => {
    sickOverlay.classList.add("hidden");
  });
}

function renderDynamicQuestions(role, container) {
  container.innerHTML = "";

  if (!roleQuestionsData[role]) {
    container.classList.add("hidden");
    return;
  }

  const roleData = roleQuestionsData[role][currentLang] || roleQuestionsData[role]["tr"];
  if (!roleData) {
    container.classList.add("hidden");
    return;
  }

  container.classList.remove("hidden");

  const titleEl = document.createElement("h3");
  titleEl.textContent = roleData.title;
  container.appendChild(titleEl);

  const descEl = document.createElement("p");
  descEl.className = "sub-desc";
  descEl.textContent = roleData.description;
  container.appendChild(descEl);

  const selectPlaceholder = (langData[currentLang] && langData[currentLang].select_default) || "Seçiniz...";

  roleData.questions.forEach((q, index) => {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.innerHTML = `Bonus #${index + 1}. ${q.label} ${q.required ? "<span>*</span>" : ""}`;
    group.appendChild(label);

    let inputEl;

    if (q.type === "textarea") {
      inputEl = document.createElement("textarea");
      inputEl.rows = 3;
      inputEl.placeholder = q.placeholder || "";
    } else if (q.type === "select") {
      inputEl = document.createElement("select");
      const defaultOpt = document.createElement("option");
      defaultOpt.value = "";
      defaultOpt.disabled = true;
      defaultOpt.selected = true;
      defaultOpt.textContent = selectPlaceholder;
      inputEl.appendChild(defaultOpt);

      q.options.forEach(optText => {
        const opt = document.createElement("option");
        opt.value = optText;
        opt.textContent = optText;
        inputEl.appendChild(opt);
      });
    } else {
      inputEl = document.createElement("input");
      inputEl.type = q.type || "text";
      inputEl.placeholder = q.placeholder || "";
    }

    inputEl.name = q.id;
    if (q.required) inputEl.required = true;

    group.appendChild(inputEl);
    container.appendChild(group);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const hud = document.createElement("div");
  hud.className = "combo-hud";
  hud.innerHTML = `<span class="combo-label">COMBO</span><span class="combo-count" id="comboValue">0x</span>`;
  document.body.appendChild(hud);

  const form = document.getElementById("prismForm");
  const comboValue = document.getElementById("comboValue");

  const updateCombo = () => {
    const inputs = form.querySelectorAll("input[required], select[required], textarea[required]");
    let filled = 0;
    inputs.forEach(el => {
      if (el.value && el.value.trim() !== "") filled++;
    });
    comboValue.textContent = `${filled}x`;
    hud.classList.remove("bump");
    void hud.offsetWidth;
    hud.classList.add("bump");
  };

  form.addEventListener("input", updateCombo);
  form.addEventListener("change", updateCombo);
});

// Sol üstteki site logosuna tıklayınca "READY?" / "PRISM CREW!" balonu çıkarır
document.addEventListener("DOMContentLoaded", () => {
  const leftLogo = document.querySelector(".corner-left-logo");
  if (!leftLogo) return;

  const leftPhrases = ["PRISM CREW!", "READY?", "3, 2, 1, GO!", "LET'S FUNK!"];
  const leftColors = ["#c24b99", "#00ffff"]; // Mor ve Turkuaz
  const sparkSymbols = ["⚡", "★", "✦", "♪"];
  let leftAudioCtx = null;

  leftLogo.addEventListener("click", () => {
    const randomColor = leftColors[Math.floor(Math.random() * leftColors.length)];

    // 1. Sol Balon
    const bubble = document.createElement("div");
    bubble.className = "left-bubble";
    bubble.style.setProperty("--bubble-glow", randomColor);
    bubble.textContent = leftPhrases[Math.floor(Math.random() * leftPhrases.length)];
    document.body.appendChild(bubble);
    setTimeout(() => bubble.remove(), 750);

    // 2. Etrafa saçılan neon parıltılar
    for (let i = 0; i < 3; i++) {
      const spark = document.createElement("span");
      spark.className = "floating-note";
      spark.textContent = sparkSymbols[Math.floor(Math.random() * sparkSymbols.length)];
      spark.style.color = leftColors[i % 2];
      spark.style.top = (45 + Math.random() * 40) + "px";
      spark.style.left = (45 + Math.random() * 60) + "px";
      spark.style.setProperty("--dx", (30 + Math.random() * 50) + "px");
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    }

    // 3. FNF Countdown tarzı synth sesi
    try {
      if (!leftAudioCtx) leftAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = leftAudioCtx.createOscillator();
      const gain = leftAudioCtx.createGain();
      osc.type = "sine";
      const tones = [440, 554.37, 659.25, 880];
      osc.frequency.setValueAtTime(tones[Math.floor(Math.random() * tones.length)], leftAudioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, leftAudioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, leftAudioCtx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(leftAudioCtx.destination);
      osc.start();
      osc.stop(leftAudioCtx.currentTime + 0.18);
    } catch (e) { }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 1050;

  if (isMobileDevice) {
    const leftLogo = document.querySelector(".corner-left-logo");
    const rightIcon = document.querySelector(".corner-health-icon");
    if (leftLogo) leftLogo.style.display = "none";
    if (rightIcon) rightIcon.style.display = "none";
  }
});

// Arka Plan Müziği Kontrolü (136 BPM Senkronlu)
let isMusicPlaying = false;

function updateMusicButtonText() {
  const musicBtn = document.getElementById("musicToggleBtn");
  if (!musicBtn) return;
  const dict = langData[currentLang] || {};
  if (isMusicPlaying) {
    musicBtn.textContent = dict.music_on || "🎵 MÜZİK: AÇIK";
  } else {
    musicBtn.textContent = dict.music_off || "🔇 MÜZİK: KAPALI";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const musicBtn = document.getElementById("musicToggleBtn");
  const bgMusic = document.getElementById("bgMusic");
  if (!musicBtn || !bgMusic) return;

  bgMusic.volume = 0.25;

  musicBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      bgMusic.pause();
      document.body.classList.remove("music-active");
      musicBtn.classList.remove("playing");
      isMusicPlaying = false;
      updateMusicButtonText();
    } else {
      bgMusic.play().then(() => {
        document.body.classList.add("music-active");
        musicBtn.classList.add("playing");
        isMusicPlaying = true;
        updateMusicButtonText();
      }).catch(() => {
        alert("public/assets/audio/ müzik dosyası bulunamadı!");
      });
    }
  });
});

// FNF Otomatik Sezon Teması Motoru (Özel Karakter İkonlarıyla)
document.addEventListener("DOMContentLoaded", () => {
  const now = new Date();
  const month = now.getMonth(); // 0 = Ocak ... 11 = Aralık
  const day = now.getDate();
  const urlParams = new URLSearchParams(window.location.search);
  const forcedTheme = urlParams.get("tema"); // ?tema=newyear | halloween | summer | default

  let activeSeason = null;

  if (["newyear", "halloween", "summer"].includes(forcedTheme)) {
    activeSeason = forcedTheme;
  } else if (forcedTheme !== "default") {
    if ((month === 11 && day >= 30) || (month === 0 && day <= 5)) {
      activeSeason = "newyear";
    } else if ((month === 9 && day >= 25) || (month === 10 && day <= 2)) {
      activeSeason = "halloween";
    } else if ((month === 5 && day >= 15) || month === 6 || month === 7) {
      activeSeason = "summer";
    }
  }

  const cornerImg = document.querySelector(".corner-health-icon img");
  if (!activeSeason) {
    if (cornerImg) cornerImg.src = "assets/icons/BFAli.png";
    loadSeasonAudioConfig("default");
    return;
  }

  const seasonConfigs = {
    newyear: {
      className: "theme-newyear",
      iconSrc: "assets/icons/BFAliNY.png",
      badgeText: "🎄 WEEK 5: NEW YEAR SPECIAL — PRISM CREW ❄️",
      badgeBg: "linear-gradient(90deg, #d90429, #2b9348)",
      particles: ["❄", "❅", "✨"],
      glow: "#00ffff"
    },
    halloween: {
      className: "theme-halloween",
      iconSrc: "assets/icons/BFAliH.png",
      badgeText: "🎃 WEEK 2: SPOOKY MONTH — PRISM CREW 👻",
      badgeBg: "linear-gradient(90deg, #ff6d00, #7b2cbf)",
      particles: ["🎃", "👻", "🦇"],
      glow: "#ff6d00"
    },
    summer: {
      className: "theme-summer",
      iconSrc: "assets/icons/BFAliS.png",
      badgeText: "☀️ SUMMER FUNKIN' — PRISM CREW 🌴",
      badgeBg: "linear-gradient(90deg, #ff007f, #ffbe0b)",
      particles: ["☀️", "🌴", "✨"],
      glow: "#ffbe0b"
    }
  };

  const cfg = seasonConfigs[activeSeason];
  document.body.classList.add(cfg.className);
  loadSeasonAudioConfig(activeSeason);

  // Özel Sezon İkonunu Yükle
  if (cornerImg && cfg.iconSrc) {
    cornerImg.src = cfg.iconSrc;
  }

  const badge = document.querySelector(".week-badge");
  if (badge) {
    badge.textContent = cfg.badgeText;
    badge.style.background = cfg.badgeBg;
  }

  // Sezon parçacıklarını hafifçe yağdır
  setInterval(() => {
    if (document.hidden) return;
    const el = document.createElement("div");
    el.className = "season-particle";
    el.textContent = cfg.particles[Math.floor(Math.random() * cfg.particles.length)];
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = (0.8 + Math.random() * 0.9) + "rem";
    el.style.textShadow = `0 0 8px ${cfg.glow}`;
    const duration = 4.5 + Math.random() * 5;
    el.style.animationDuration = duration + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
  }, 450);
});

document.addEventListener("DOMContentLoaded", () => {
  const cornerIcon = document.querySelector(".corner-health-icon");
  if (!cornerIcon) return;

  const bubbleThemes = {
    default: {
      phrases: ["🎤 BEEP BOOP!", "🎤 BAP SKEEBOP!", "🎤 BEEP!!", "🎤 BOOP BEP!"],
      colors: ["#0088ff", "#ff1e27"],
      symbols: ["♪", "♫", "★", "⚡"]
    },
    newyear: {
      phrases: ["🎅 HO HO BEEP!", "❄️ WINTER BOOP!", "🎄 MERRY FUNKIN'!", "✨ NEW YEAR BEEP!"],
      colors: ["#00ffff", "#ff2a2a"],
      symbols: ["❄", "🎄", "✨", "♪"]
    },
    halloween: {
      phrases: ["🎃 SPOOKY BEEP!", "👻 IT'S SPOOKY MONTH!", "🦇 BOO BOOP!", "😈 SCARY BEEP!"],
      colors: ["#ff6d00", "#9d4edd"],
      symbols: ["🎃", "👻", "🦇", "♫"]
    },
    summer: {
      phrases: ["☀️ SUMMER BEEP!", "🌴 BEACH BOOP!", "🔥 FUNKIN' HOT!", "🕶️ COOL BEEP!"],
      colors: ["#ffbe0b", "#ff007f"],
      symbols: ["☀️", "🌴", "✨", "♪"]
    }
  };

  let audioCtx = null;

  cornerIcon.addEventListener("click", () => {
    // Aktif temayı body class'ından algıla
    let currentTheme = "default";
    if (document.body.classList.contains("theme-newyear")) currentTheme = "newyear";
    else if (document.body.classList.contains("theme-halloween")) currentTheme = "halloween";
    else if (document.body.classList.contains("theme-summer")) currentTheme = "summer";

    const themeData = bubbleThemes[currentTheme];
    const randomColor = themeData.colors[Math.floor(Math.random() * themeData.colors.length)];

    // 1. Temaya Özel Neon Diyalog Balonu
    const bubble = document.createElement("div");
    bubble.className = "beep-bubble";
    bubble.style.setProperty("--bubble-glow", randomColor);
    bubble.textContent = themeData.phrases[Math.floor(Math.random() * themeData.phrases.length)];
    document.body.appendChild(bubble);
    setTimeout(() => bubble.remove(), 750);

    // 2. Temaya Özel Uçuşan Parçacıklar / Notalar
    for (let i = 0; i < 3; i++) {
      const note = document.createElement("span");
      note.className = "floating-note";
      note.textContent = themeData.symbols[Math.floor(Math.random() * themeData.symbols.length)];
      note.style.color = themeData.colors[i % themeData.colors.length];
      note.style.top = (45 + Math.random() * 40) + "px";
      note.style.right = (45 + Math.random() * 60) + "px";
      note.style.setProperty("--dx", (-30 - Math.random() * 50) + "px");
      document.body.appendChild(note);
      setTimeout(() => note.remove(), 700);
    }

    // 3. 8-bit FNF vokal notası
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      const notes = [523.25, 587.33, 659.25, 783.99];
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch (e) { }
  });
});

// Backend bpmController'dan aktif sezonun müziğini ve BPM hızını yükle
async function loadSeasonAudioConfig(seasonName) {
    const fallbackConfigs = {
        default:   { musicSrc: "assets/audio/bgm.mp3",   bpm: 136 },
        newyear:   { musicSrc: "assets/audio/bgmNY.mp3", bpm: 103 },
        halloween: { musicSrc: "assets/audio/bgmH.mp3",  bpm: 103 },
        summer:    { musicSrc: "assets/audio/bgmS.mp3",  bpm: 103 }
    };

    try {
        const res = await fetch(`/api/music-config?season=${seasonName || "default"}`);
        if (!res.ok) throw new Error("Backend kapali");
        const data = await res.json();

        const bgMusic = document.getElementById("bgMusic");
        if (bgMusic && data.musicSrc) {
            bgMusic.src = data.musicSrc;
            bgMusic.load(); // Tarayıcıya yeni şarkıyı zorla yüklet
        }
        if (data.beatDuration) {
            document.documentElement.style.setProperty("--beat-speed", `${data.beatDuration}s`);
        }
    } catch (err) {
        // Live Server (5500) gibi backendsiz ortamda test ediliyorsa burası devreye girer
        const fb = fallbackConfigs[seasonName] || fallbackConfigs.default;
        const bgMusic = document.getElementById("bgMusic");
        if (bgMusic) {
            bgMusic.src = fb.musicSrc;
            bgMusic.load();
        }
        document.documentElement.style.setProperty("--beat-speed", `${(60 / fb.bpm).toFixed(4)}s`);
    }
}

// =========================================
// 1. FNF HEALTH BAR (İLERLEME ÇUBUĞU) & 2. GİZLİ KOD (PRISM / FNF)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("prismForm");
    const healthFill = document.getElementById("fnfHealthFill");

    // Health Bar Güncelleme
    const updateHealthBar = () => {
        if (!form || !healthFill) return;
        const requiredInputs = form.querySelectorAll("input[required], select[required], textarea[required]");
        if (requiredInputs.length === 0) return;

        let filledCount = 0;
        requiredInputs.forEach(el => {
            if (el.value && el.value.trim() !== "") filledCount++;
        });

        const percent = Math.round((filledCount / requiredInputs.length) * 100);
        const healthText = document.getElementById("fnfHealthText");
        if (healthText) healthText.textContent = `HP: ${percent}%`;
        healthFill.style.width = `${percent}%`;
    };

    if (form) {
        form.addEventListener("input", updateHealthBar);
        form.addEventListener("change", updateHealthBar);
    }

    // Gizli Klavye Kodu (Kullanıcı input'a yazmıyorken "prism" veya "fnf" yazarsa tetiklenir)
    let keyBuffer = "";
    const fnfPalette = ["#c24b99", "#00ffff", "#12fa05", "#f9393f", "#ffcc00"];

    document.addEventListener("keydown", (e) => {
        const tag = document.activeElement.tagName.toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") return;

        keyBuffer += e.key.toLowerCase();
        if (keyBuffer.length > 10) keyBuffer = keyBuffer.slice(-10);

        if (keyBuffer.endsWith("prism") || keyBuffer.endsWith("fnf")) {
            keyBuffer = "";
            triggerSecretEasterEgg();
        }
    });

    function triggerSecretEasterEgg() {
        // 1. Gizli Banner Göster
        const banner = document.createElement("div");
        banner.className = "secret-banner";
        banner.innerHTML = `
            <h2>🏆 SECRET UNLOCKED!</h2>
            <p>+1000 FUNKIN' RESPECT — PRISM CREW VIP PASS!</p>
        `;
        document.body.appendChild(banner);
        setTimeout(() => banner.remove(), 2200);

        // 2. 45 Adet FNF Renkli Konfeti Yağdır
        for (let i = 0; i < 45; i++) {
            const conf = document.createElement("div");
            conf.className = "secret-confetti";
            conf.style.left = Math.random() * 100 + "vw";
            conf.style.backgroundColor = fnfPalette[Math.floor(Math.random() * fnfPalette.length)];
            const duration = 1.5 + Math.random() * 1.8;
            conf.style.animationDuration = duration + "s";
            document.body.appendChild(conf);
            setTimeout(() => conf.remove(), duration * 1000);
        }
    }
});

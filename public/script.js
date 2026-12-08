let currentLang = "tr";
let langData = {};
let roleQuestionsData = {};

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [langRes, qRes] = await Promise.all([
      fetch("lang.json"),
      fetch("questions.json")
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

document.addEventListener("DOMContentLoaded", () => {
  const cornerIcon = document.querySelector(".corner-health-icon");
  if (!cornerIcon) return;

  const phrases = ["BEEP BOOP!", "BAP SKEEBOP!", "BEEP!!", "BOOP BEP!", "BEEP SKDO BEEP!"];
  const fnfColors = ["#0088ff", "#ff1e27"];
  const noteSymbols = ["♪", "♫", "★", "⚡"];
  let audioCtx = null;

  cornerIcon.addEventListener("click", () => {
    const randomColor = fnfColors[Math.floor(Math.random() * fnfColors.length)];

    // 1. Neon FNF Diyalog Balonu
    const bubble = document.createElement("div");
    bubble.className = "beep-bubble";
    bubble.style.setProperty("--bubble-glow", randomColor);
    bubble.style.borderColor = randomColor;
    bubble.textContent = "🎤 " + phrases[Math.floor(Math.random() * phrases.length)];
    document.body.appendChild(bubble);
    setTimeout(() => bubble.remove(), 750);

    // 2. İkonun etrafından 3 tane renkli nota fırlat
    for (let i = 0; i < 3; i++) {
      const note = document.createElement("span");
      note.className = "floating-note";
      note.textContent = noteSymbols[Math.floor(Math.random() * noteSymbols.length)];
      note.style.color = fnfColors[(i + Math.floor(Math.random() * 4)) % 4];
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
        alert("public/bgm.mp3 dosyası bulunamadı!");
      });
    }
  });
});
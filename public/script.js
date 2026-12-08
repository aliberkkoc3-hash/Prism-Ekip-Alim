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
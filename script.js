const WEB3FORMS_ACCESS_KEY = "34283e88-3f96-436c-b82c-a294c5569d1b";

const FALLBACK_QUESTIONS = {
  "Topluluk Yöneticisi / Moderatör": {
    "title": "🛡️ MODERATOR BOSS BATTLE — EK DEĞERLENDİRME",
    "description": "Bu rolü seçtiğin için aşağıdaki topluluk yönetimi ve kriz senaryolarını da geçmen gerekiyor!",
    "questions": [
      {
        "id": "mod_01_bots",
        "label": "Daha önce hangi moderasyon botlarını (Dyno, Carl-bot, MEE6, Sapphire vb.) aktif olarak yönettiniz?",
        "type": "text",
        "placeholder": "Örn: Carl-bot oto-mod kurulumu, Dyno log sistemleri...",
        "required": true
      },
      {
        "id": "mod_02_experience",
        "label": "Daha önce kaç kişilik sunucularda moderatörlük veya yöneticilik yaptınız?",
        "type": "select",
        "options": [
          "Daha önce yetkili olmadım",
          "100 - 500 üyeli sunucu",
          "500 - 2.000 üyeli sunucu",
          "2.000+ üyeli büyük topluluk"
        ],
        "required": true
      },
      {
        "id": "mod_03_scenario_raid",
        "label": "Senaryo 1: Sunucuya aniden spam/raid saldırısı başladı ve üst yetkililer çevrimdışı. İlk 30 saniyede ne yaparsınız?",
        "type": "textarea",
        "placeholder": "Adım adım aksiyon planınızı yazın...",
        "required": true
      },
      {
        "id": "mod_04_scenario_drama",
        "label": "Senaryo 2: Sunucunun çok aktif ve sevilen bir üyesi, yeni gelen bir üyeye hakaret ediyor. Nasıl bir yol izlersiniz?",
        "type": "textarea",
        "placeholder": "Tarafsızlık ve kural uygulama yaklaşımınızı anlatın...",
        "required": true
      },
      {
        "id": "mod_05_event_idea",
        "label": "Topluluğu aktif tutmak için düzenleyebileceğiniz yaratıcı bir etkinlik fikri paylaşın.",
        "type": "textarea",
        "placeholder": "Örn: FNF Turnuvası, çekiliş, geliştirici soru-cevap gecesi...",
        "required": true
      }
    ]
  },
  "FNF Mini Modder": {
    "title": "🎤 FNF MINI MODDER — HIZ & PROTOTİP TESTİ",
    "description": "Kısa sürede eğlenceli ve akıcı mini modlar çıkarabilmek için teknik bilgini ölçelim!",
    "questions": [
      {
        "id": "minimod_01_engine",
        "label": "Hangi FNF motorlarına (Psych Engine, Codename Engine, V-Slice, Kade vb.) hakimsiniz?",
        "type": "text",
        "placeholder": "Örn: Psych Engine 0.7.3 Lua & HScript...",
        "required": true
      },
      {
        "id": "minimod_02_skills",
        "label": "Bir mini modda tek başınıza hangi kısımları halledebilirsiniz? (Kod, Chart, Portlama, UI vb.)",
        "type": "textarea",
        "placeholder": "Örn: Stage ekleme, karakter JSON ayarları, basit event kodlama ve chart...",
        "required": true
      },
      {
        "id": "minimod_03_speed",
        "label": "1 şarkılık temel bir mini modu (assetler hazırsa) ortalama kaç günde oynanabilir hale getirirsiniz?",
        "type": "select",
        "options": [
          "1 - 2 Gün",
          "3 - 5 Gün",
          "1 Hafta",
          "1 Haftadan Fazla"
        ],
        "required": true
      }
    ]
  },
  "FNF Mod Türkçe Yama": {
    "title": "🇹🇷 FNF MOD TÜRKÇE YAMA — ÇEVİRİ & YERELLEŞTİRME TESTİ",
    "description": "Modların hikayesini ve esprilerini Türk oyunculara en doğal şekilde aktarmak için birkaç soru!",
    "questions": [
      {
        "id": "tr_01_english",
        "label": "İngilizce okuma/anlama ve argo/mizah (slang) çevirisi seviyeniz nedir?",
        "type": "select",
        "options": [
          "Orta Seviye (Sözlük/Çeviri desteğiyle)",
          "İyi Seviye (Diyalogları rahatça çevirebilirim)",
          "Çok İyi / Akıcı (Kültürel uyarlama ve espri çevirisi yapabilirim)"
        ],
        "required": true
      },
      {
        "id": "tr_02_tech",
        "label": "FNF mod dosyalarında diyalog (.json / .txt), altyazı (Lua) veya görsel üzerindeki yazıları (Photoshop/Animate) düzenleyebilir misiniz?",
        "type": "textarea",
        "placeholder": "Hangi dosya türlerini veya görselleri Türkçeleştirebildiğinizi yazın...",
        "required": true
      },
      {
        "id": "tr_03_sample",
        "label": "Örnek Çeviri: 'Yo, beep boop! You think you can out-rap me on my own turf? Bring it on, little man!' cümlesini FNF atmosferine uygun Türkçeleştirin:",
        "type": "textarea",
        "placeholder": "Çevirinizi buraya yazın...",
        "required": true
      }
    ]
  },
  "FNF Charter": {
    "title": "⬅⬇⬆➡ FNF CHARTER — RİTİM & SYNC DEĞERLENDİRMESİ",
    "description": "Oyunculara 'SICK!!' hissi veren akıcı ve adil chartlar hazırlamak için detayları paylaş!",
    "questions": [
      {
        "id": "chart_01_style",
        "label": "Hangi tarz şarkılarda chart yapmayı daha çok seviyorsunuz?",
        "type": "text",
        "placeholder": "Örn: Hızlı/Spammy (Dave & Bambi tarzı), Teknik/Stream, Hikaye/Chill, Modchartlı...",
        "required": true
      },
      {
        "id": "chart_02_tools",
        "label": "Chart yaparken hangi editörleri kullanıyorsunuz? (Psych Chart Editor, ArrowVortex, Moon4K vb.)",
        "type": "text",
        "placeholder": "Örn: ArrowVortex + Psych Engine Chart Editor...",
        "required": true
      },
      {
        "id": "chart_03_quality",
        "label": "İyi bir chart ile kötü/haksız (overcharted) bir chart arasındaki en önemli fark sizce nedir?",
        "type": "textarea",
        "placeholder": "BPM uyumu, el yormayan patternler, vokal takibi vb. düşüncelerinizi yazın...",
        "required": true
      }
    ]
  }
};

let roleQuestionsData = {};

document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch("questions.json");
        if (!response.ok) throw new Error("JSON dosyası okunamadı");
        roleQuestionsData = await response.json();
    } catch (error) {
        roleQuestionsData = FALLBACK_QUESTIONS;
    }

    initFormLogic();
    initArrowInteractive();
});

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

        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "LOADING SONG... GÖNDERİLİYOR...";

        const formData = new FormData(form);
        formData.append("access_key", WEB3FORMS_ACCESS_KEY);

        const applicantName = formData.get("01_Ad_Soyad") || "Yeni Aday";
        const department = formData.get("06_Departman") || "Belirtilmedi";
        formData.append("subject", `Prism Crew Yeni Başvuru: ${applicantName} (${department})`);
        formData.append("from_name", "Prism Crew Başvuru Sistemi");

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                ratingTitle.textContent = "SICK!!";
                ratingTitle.classList.remove("shit");
                ratingMessage.textContent = "Başvurun ritmi hiç kaçırmadan e-posta kutumuza ulaştı!";
                sickOverlay.classList.remove("hidden");
                form.reset();
                dynamicContainer.classList.add("hidden");
                dynamicContainer.innerHTML = "";
            } else {
                throw new Error(data.message || "Gönderim başarısız oldu.");
            }
        } catch (error) {
            ratingTitle.textContent = "MISS!!";
            ratingTitle.classList.add("shit");
            ratingMessage.textContent = "Bağlantı hatası oluştu, lütfen internetini kontrol edip tekrar dene: " + error.message;
            sickOverlay.classList.remove("hidden");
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

    const roleData = roleQuestionsData[role];
    container.classList.remove("hidden");

    const titleEl = document.createElement("h3");
    titleEl.textContent = roleData.title;
    container.appendChild(titleEl);

    const descEl = document.createElement("p");
    descEl.className = "sub-desc";
    descEl.textContent = roleData.description;
    container.appendChild(descEl);

    roleData.questions.forEach((q, index) => {
        const group = document.createElement("div");
        group.className = "form-group";

        const label = document.createElement("label");
        label.innerHTML = `Bonus Soru ${index + 1}. ${q.label} ${q.required ? "<span>*</span>" : ""}`;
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
            defaultOpt.textContent = "Seçiniz...";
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

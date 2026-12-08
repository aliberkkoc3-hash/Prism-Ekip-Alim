const FALLBACK_QUESTIONS = {
    "Topluluk Yöneticisi / Moderatör": {
        title: "🛡️ MODERATOR BOSS BATTLE — EK DEĞERLENDİRME",
        description: "Bu rolü seçtiğin için aşağıdaki topluluk yönetimi ve kriz senaryolarını da geçmen gerekiyor!",
        questions: [
            { id: "mod_01_bots", label: "Daha önce hangi moderasyon botlarını (Dyno, Carl-bot, MEE6, Sapphire vb.) aktif olarak yönettiniz?", type: "text", placeholder: "Örn: Carl-bot oto-mod kurulumu, Dyno log sistemleri...", required: true },
            { id: "mod_02_experience", label: "Daha önce kaç kişilik sunucularda moderatörlük veya yöneticilik yaptınız?", type: "select", options: ["Daha önce yetkili olmadım", "100 - 500 üyeli sunucu", "500 - 2.000 üyeli sunucu", "2.000+ üyeli büyük topluluk"], required: true },
            { id: "mod_03_scenario_raid", label: "Senaryo 1: Sunucuya aniden spam/raid saldırısı başladı ve üst yetkililer çevrimdışı. İlk 30 saniyede ne yaparsınız?", type: "textarea", placeholder: "Adım adım aksiyon planınızı yazın...", required: true },
            { id: "mod_04_scenario_drama", label: "Senaryo 2: Sunucunun çok aktif ve sevilen bir üyesi, yeni gelen bir üyeye hakaret ediyor. Nasıl bir yol izlersiniz?", type: "textarea", placeholder: "Tarafsızlık ve kural uygulama yaklaşımınızı anlatın...", required: true },
            { id: "mod_05_event_idea", label: "Topluluğu aktif tutmak için düzenleyebileceğiniz yaratıcı bir etkinlik fikri paylaşın.", type: "textarea", placeholder: "Örn: FNF Turnuvası, çekiliş, geliştirici soru-cevap gecesi...", required: true }
        ]
    },
    "FNF Mini Modder": {
        title: "⚡ FNF MINI MODDER — EK DEĞERLENDİRME",
        description: "One-shot ve mini mod geliştirme becerilerini ölçmemiz için aşağıdaki soruları yanıtla!",
        questions: [
            { id: "minimod_01_engine", label: "Hangi FNF motorlarına (Psych Engine, Codename Engine, Kade, V-Slice) hakimsiniz?", type: "text", placeholder: "Örn: Psych Engine 0.7.3 Lua & HScript...", required: true },
            { id: "minimod_02_skills", label: "Tek başınıza bir mini modun hangi kısımlarını (Kodlama, Chart, Stage ekleme, Menü) yapabiliyorsunuz?", type: "textarea", placeholder: "Yaptığınız işleri kısaca sıralayın...", required: true },
            { id: "minimod_03_speed", label: "Hazır müzik ve sprite verilen 1 şarkılık bir mini modu ortalama kaç günde çalışır hale getirirsiniz?", type: "select", options: ["1 - 2 Gün içinde", "3 - 5 Gün içinde", "1 Hafta içinde", "1 Haftadan uzun sürer"], required: true }
        ]
    },
    "FNF Mod Türkçe Yama": {
        title: "🌍 FNF TÜRKÇE YAMA & YERELLEŞTİRME — EK DEĞERLENDİRME",
        description: "Mod diyalogları, menüler ve şarkı sözü çevirileri için aşağıdaki soruları doldur!",
        questions: [
            { id: "tr_01_english", label: "İngilizce seviyenizi ve oyun/argo terimlerine hakimiyetinizi nasıl değerlendirirsiniz?", type: "select", options: ["Orta (B1) — Sözlük/çeviri desteğiyle hallederim", "İyi (B2) — Çoğu diyaloğu rahatça çeviririm", "İleri (C1/C2) — Deyimleri ve esprileri birebir uyarlarım"], required: true },
            { id: "tr_02_technical", label: "Lua/JSON dosyalarındaki diyalogları düzenleme veya Türkçe karakter (ğ, ü, ş, ı, ö, ç) font sorunu çözme deneyiminiz var mı?", type: "textarea", placeholder: "Varsa daha önce çevirdiğiniz modlardan bahsedin...", required: true },
            { id: "tr_03_sample", label: "Örnek Çeviri Testi: 'Yo Boyfriend, you think you got the bars to beat me on my own turf? Bring it on!' cümlesini FNF atmosferine uygun Türkçe'ye çevirin.", type: "textarea", placeholder: "Doğal ve oyuna yakışan bir çeviri yazın...", required: true }
        ]
    },
    "FNF Charter": {
        title: "🎹 FNF CHARTER — EK DEĞERLENDİRME",
        description: "Ritim ve note yerleşimi kaliteni anlamamız için aşağıdaki soruları yanıtla!",
        questions: [
            { id: "chart_01_bpm", label: "BPM değişimleri (BPM Changes), Scroll Speed efektleri ve kamera odakları (Camera Movement) konusunda ne kadar deneyimlisiniz?", type: "textarea", placeholder: "Chart editörü kullanım deneyiminizi anlatın...", required: true },
            { id: "chart_02_style", label: "Genellikle hangi tarz chartlar yapıyorsunuz? (Spammy/Dave & Bambi tarzı mı, yoksa dengeli/ritmik resmi FNF tarzı mı?)", type: "text", placeholder: "Örn: Dengeli, ritim odaklı ve oynanabilir chartlar...", required: true },
            { id: "chart_03_video", label: "Yaptığınız bir chartın oynanış videosu (YouTube / Google Drive linki) varsa paylaşın:", type: "url", placeholder: "https://...", required: false }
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
                    ratingMessage.textContent = "Başvurun ritmi hiç kaçırmadan e-posta kutumuza ulaştı!";
                }
                sickOverlay.classList.remove("hidden");
                form.reset();
                dynamicContainer.innerHTML = "";
                dynamicContainer.classList.add("hidden");
            } else {
                throw new Error(result.message || "Gönderim başarısız oldu.");
            }
        } catch (error) {
            if (ratingTitle) {
                ratingTitle.textContent = "MISS!!";
                ratingTitle.classList.add("shit");
                ratingMessage.textContent = "Sunucu hatası oluştu: " + error.message;
                sickOverlay.classList.remove("hidden");
            } else {
                alert("Gönderim hatası: " + error.message);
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

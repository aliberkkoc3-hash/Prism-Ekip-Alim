require("dotenv").config();
const express = require("express");
const { google } = require("googleapis");
const path = require("path");
const fs = require("fs");
const { getMusicConfig } = require("./backend/bpmController");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/music-config", (req, res) => {
    const season = req.query.season || "default";
    res.json(getMusicConfig(season));
});

// Port 443 (HTTPS) Üzerinden Çalışan Gmail API Kurulumu
const oAuth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    "https://google.com"
);
oAuth2Client.setCredentials({ refresh_token: process.env.GMAIL_REFRESH_TOKEN });
const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

// Türkçe karakterleri bozmadan HTTPS üzerinden Gmail API ile mail atan fonksiyon
async function sendMailViaHttps({ from, to, subject, html }) {
    const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString("base64")}?=`;
    const messageParts = [
        `From: ${from}`,
        `To: ${to}`,
        "Content-Type: text/html; charset=utf-8",
        "MIME-Version: 1.0",
        `Subject: ${utf8Subject}`,
        "",
        html
    ];
    const message = messageParts.join("\n");
    const encodedMessage = Buffer.from(message)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

    await gmail.users.messages.send({
        userId: "me",
        requestBody: { raw: encodedMessage }
    });
}

const REPLY_TEXTS = {
    tr: {
        subject: "⚡ Prism Crew Stüdyo — Başvurun Alındı!",
        badge: "SICK!! BAŞVURUN ALINDI!",
        greeting: "Selam",
        intro: "ekibine <strong style=\"color: #00ffff;\">{{DEPARTMAN}}</strong> pozisyonu için gönderdiğin başvuru ritmi hiç kaçırmadan sistemimize ulaştı!",
        summaryTitle: "📋 BAŞVURU KAYIT ÖZETİN",
        lblDept: "🎯 Departman:",
        lblDate: "🕒 Gönderim Zamanı:",
        nextTitle: "⏭ BUNDAN SONRA NE OLACAK?",
        step1: "<strong>1. İnceleme:</strong> Yönetim ve geliştirici ekibimiz portfolyonu ve yanıtlarını değerlendirecek.",
        step2: "<strong>2. İletişim:</strong> Olumlu değerlendirilmesi halinde seninle <strong>Discord (<code>{{DISCORD}}</code>)</strong> üzerinden iletişime geçeceğiz.",
        step3: "<strong>3. İpucu:</strong> Discord arkadaşlık isteklerinin açık olduğundan emin ol!",
        signoff: "Sahneye çıkmaya hazır kal!",
        team: "— Prism Crew Yönetim Ekibi",
        footer: "Bu e-posta Prism Crew Stüdyo tarafından otomatik olarak gönderilmiştir. Lütfen bu mesaja yanıt vermeyiniz."
    },
    en: {
        subject: "⚡ Prism Crew Studio — Application Received!",
        badge: "SICK!! APPLICATION RECEIVED!",
        greeting: "Hey",
        intro: "your application to <strong>Prism Crew Studio</strong> for the <strong style=\"color: #00ffff;\">{{DEPARTMAN}}</strong> role hit our inbox without missing a beat!",
        summaryTitle: "📋 APPLICATION SUMMARY",
        lblDept: "🎯 Department:",
        lblDate: "🕒 Submitted At:",
        nextTitle: "⏭ WHAT HAPPENS NEXT?",
        step1: "<strong>1. Review:</strong> Our directors and dev team will review your portfolio and answers.",
        step2: "<strong>2. Contact:</strong> If accepted, we will reach out to you via <strong>Discord (<code>{{DISCORD}}</code>)</strong>.",
        step3: "<strong>3. Tip:</strong> Make sure your Discord friend requests are open!",
        signoff: "Stay ready to hit the stage!",
        team: "— Prism Crew Management Team",
        footer: "This email was sent automatically by Prism Crew Studio. Please do not reply to this message."
    },
    es: {
        subject: "⚡ Prism Crew Studio — ¡Postulación Recibida!",
        badge: "SICK!! ¡POSTULACIÓN RECIBIDA!",
        greeting: "Hola",
        intro: "tu postulación para <strong>Prism Crew Studio</strong> en el puesto de <strong style=\"color: #00ffff;\">{{DEPARTMAN}}</strong> llegó a nuestra bandeja sin perder el ritmo!",
        summaryTitle: "📋 RESUMEN DE TU POSTULACIÓN",
        lblDept: "🎯 Departamento:",
        lblDate: "🕒 Fecha de Envío:",
        nextTitle: "⏭ ¿QUÉ SIGUE AHORA?",
        step1: "<strong>1. Revisión:</strong> Nuestro equipo directivo y de desarrollo revisará tu portafolio y respuestas.",
        step2: "<strong>2. Contacto:</strong> Si eres seleccionado, te contactaremos por <strong>Discord (<code>{{DISCORD}}</code>)</strong>.",
        step3: "<strong>3. Consejo:</strong> ¡Asegúrate de tener abiertas las solicitudes de amistad en Discord!",
        signoff: "¡Prepárate para subir al escenario!",
        team: "— Equipo Directivo de Prism Crew",
        footer: "Este correo fue enviado automáticamente por Prism Crew Studio. Por favor, no respondas a este mensaje."
    }
};

app.post("/api/basvuru", async (req, res) => {
    try {
        const data = req.body;
        const lang = data["selected_language"] || "tr";
        const adSoyad = data["01_Ad_Soyad"] || "Bilinmiyor";
        const discord = data["03_Discord"] || "Belirtilmedi";
        const applicantEmail = data["04_Email"];
        const departman = data["06_Departman"] || "Belirtilmedi";
        const tarih = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

        let tableRows = "";
        for (const [key, value] of Object.entries(data)) {
            if (key === "selected_language") continue;
            if (value && String(value).trim() !== "") {
                const cleanKey = key.replace(/_/g, " ");
                tableRows += `
                    <tr>
                        <td style="padding: 12px; border-bottom: 1px solid #2d1b4e; font-weight: bold; color: #c4b5fd; width: 38%; vertical-align: top;">${cleanKey}</td>
                        <td style="padding: 12px; border-bottom: 1px solid #2d1b4e; color: #ffffff; vertical-align: top;">${String(value).replace(/\n/g, "<br>")}</td>
                    </tr>
                `;
            }
        }

        const adminTemplatePath = path.join(__dirname, "templates", "emailTemplate.html");
        let adminHtml = fs.readFileSync(adminTemplatePath, "utf-8")
            .replace(/{{AD_SOYAD}}/g, adSoyad)
            .replace(/{{DEPARTMAN}}/g, `${departman} [${lang.toUpperCase()}]`)
            .replace(/{{TARIH}}/g, tarih)
            .replace("{{TABLE_ROWS}}", tableRows);

        await sendMailViaHttps({
            from: `"Prism Crew Başvuru Sistemi" <${process.env.GMAIL_USER}>`,
            to: process.env.RECEIVER_EMAIL || process.env.GMAIL_USER,
            subject: `🎤 [${lang.toUpperCase()}] Yeni Başvuru: ${adSoyad} (${departman})`,
            html: adminHtml
        });

        if (applicantEmail) {
            const t = REPLY_TEXTS[lang] || REPLY_TEXTS.tr;
            const introText = t.intro.replace(/{{DEPARTMAN}}/g, departman);
            const step2Text = t.step2.replace(/{{DISCORD}}/g, discord);

            const replyTemplatePath = path.join(__dirname, "templates", "applicantReply.html");
            let replyHtml = fs.readFileSync(replyTemplatePath, "utf-8")
                .replace("SICK!! BAŞVURUN ALINDI!", t.badge)
                .replace("Selam", t.greeting)
                .replace(/{{AD_SOYAD}}/g, adSoyad)
                .replace("<strong>Prism Crew Stüdyo</strong> ekibine <strong style=\"color: #00ffff;\">{{DEPARTMAN}}</strong> pozisyonu için gönderdiğin başvuru ritmi hiç kaçırmadan sistemimize ulaştı!", introText)
                .replace("📋 BAŞVURU KAYIT ÖZETİN", t.summaryTitle)
                .replace("🎯 Departman:", t.lblDept)
                .replace("🕒 Gönderim Zamanı:", t.lblDate)
                .replace(/{{DEPARTMAN}}/g, departman)
                .replace(/{{DISCORD}}/g, discord)
                .replace(/{{TARIH}}/g, tarih)
                .replace("⏭ BUNDAN SONRA NE OLACAK?", t.nextTitle)
                .replace("<strong>1. İnceleme:</strong> Yönetim ve geliştirici ekibimiz portfolyonu ve yanıtlarını değerlendirecek.", t.step1)
                .replace("<strong>2. İletişim:</strong> Olumlu değerlendirilmesi halinde seninle <strong>Discord (<code>{{DISCORD}}</code>)</strong> üzerinden iletişime geçeceğiz.", step2Text)
                .replace("<strong>3. İpucu:</strong> Discord arkadaşlık isteklerinin açık olduğundan emin ol!", t.step3)
                .replace("Sahneye çıkmaya hazır kal!", t.signoff)
                .replace("— Prism Crew Yönetim Ekibi", t.team)
                .replace("Bu e-posta Prism Crew Stüdyo tarafından otomatik olarak gönderilmiştir. Lütfen bu mesaja yanıt vermeyiniz.", t.footer);

            await sendMailViaHttps({
                from: `"Prism Crew Studio" <${process.env.GMAIL_USER}>`,
                to: applicantEmail,
                subject: `${t.subject} (${departman})`,
                html: replyHtml
            });
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Gmail API gönderme hatası:", error);
        res.status(500).json({ success: false, message: "Server error while sending email." });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Prism Crew Form Sunucusu aktif (Port 443 Gmail API): http://localhost:${PORT}`);
});

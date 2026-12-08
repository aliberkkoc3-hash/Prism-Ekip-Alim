require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
    }
});

app.post("/api/basvuru", async (req, res) => {
    try {
        const data = req.body;
        const adSoyad = data["01_Ad_Soyad"] || "Bilinmiyor";
        const discord = data["03_Discord"] || "Belirtilmedi";
        const applicantEmail = data["04_Email"];
        const departman = data["06_Departman"] || "Belirtilmedi";
        const tarih = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

        // 1. Yöneticiye gidecek soru-cevap tablosunu oluştur
        let tableRows = "";
        for (const [key, value] of Object.entries(data)) {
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
            .replace(/{{DEPARTMAN}}/g, departman)
            .replace(/{{TARIH}}/g, tarih)
            .replace("{{TABLE_ROWS}}", tableRows);

        await transporter.sendMail({
            from: `"Prism Crew Başvuru Sistemi" <${process.env.GMAIL_USER}>`,
            to: process.env.RECEIVER_EMAIL || process.env.GMAIL_USER,
            subject: `🎤 Yeni Ekip Başvurusu: ${adSoyad} (${departman})`,
            html: adminHtml
        });

        // 2. Başvuruyu yapan kişiye otomatik onay maili gönder
        if (applicantEmail) {
            const replyTemplatePath = path.join(__dirname, "templates", "applicantReply.html");
            let replyHtml = fs.readFileSync(replyTemplatePath, "utf-8")
                .replace(/{{AD_SOYAD}}/g, adSoyad)
                .replace(/{{DEPARTMAN}}/g, departman)
                .replace(/{{DISCORD}}/g, discord)
                .replace(/{{TARIH}}/g, tarih);

            await transporter.sendMail({
                from: `"Prism Crew Stüdyo" <${process.env.GMAIL_USER}>`,
                to: applicantEmail,
                subject: `⚡ Prism Crew Stüdyo — Başvurun Alındı! (${departman})`,
                html: replyHtml
            });
        }

        res.json({ success: true, message: "Başvuru ve onay maili başarıyla gönderildi!" });
    } catch (error) {
        console.error("Mail gönderme hatası:", error);
        res.status(500).json({ success: false, message: "Sunucu mail gönderirken hata oluştu." });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Prism Crew Form Sunucusu aktif: http://localhost:${PORT}`);
});


# 🌸 RosieTrack — Modular App + Quality Pack

เว็บแอปตัวอย่างสำหรับติดตามน้ำหนัก อาหาร น้ำ และรอบเดือน
พร้อมมาตรฐานคุณภาพระดับโปร (Format/Lint/Test/CI/Security Headers/Firestore Rules)

## 📦 ภายในโปรเจกต์นี้มีอะไรบ้าง
- **โค้ดแยกเป็นโมดูล**: `modules/` (ui, auth, profile, weight, meals, period)
- **หน้าเว็บหลัก**: `index.html` + `styles.css`
- **ทดสอบ**: `tests/` (Vitest + jsdom)
- **คุณภาพโค้ด**: `.eslintrc.json`, `.prettierrc.json`, `.editorconfig`
- **CI บน GitHub**: `.github/workflows/ci.yml`
- **Netlify config**: `netlify.toml` (Security Headers + SPA redirect)
- **ความปลอดภัย Firebase**: `firestore.rules` (จำกัดสิทธิ์ตาม uid)

> หมายเหตุ: โปรเจกต์นี้ใช้ Firebase CDN (ESM) — ไม่ต้องติดตั้ง SDK ผ่าน npm ก็ใช้งานได้

---

## 🚀 เริ่มต้นใช้งาน (ท้องถิ่น)
1) ติดตั้งเครื่องมือคุณภาพ (เลือกใช้ก็ได้ แต่แนะนำให้ติดตั้ง):
```bash
npm i -D prettier eslint @eslint/js eslint-plugin-import vitest jsdom
```

2) รันตรวจสอบคุณภาพ:
```bash
npm run format        # จัดโค้ดด้วย Prettier
npm run lint          # ตรวจโค้ดด้วย ESLint
npm test              # รันทดสอบด้วย Vitest
```

3) รันเว็บแบบ static local server (เลือกวิธีใดวิธีหนึ่ง):
```bash
# Python 3
python -m http.server 5173

# หรือ Node
npx serve .
```
แล้วเปิด `http://localhost:5173`

---

## 🔐 ตั้งค่า Firestore Rules
คัดลอกไฟล์ `firestore.rules` ไปวางใน Firebase Console หรือใช้ CLI:
```bash
firebase deploy --only firestore:rules
```
**กฎสำคัญ:** ให้ผู้ใช้เข้าถึงเอกสารของตัวเองเท่านั้น
```
match /artifacts/{appId}/users/{uid}/{collection=**}/{docId} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

---

## 🌍 Deploy ไป Netlify
- **Build command**: (เว้นว่าง)
- **Publish directory**: `./`
- ใช้ไฟล์ `netlify.toml` ที่ให้มา (มี Security Headers + SPA redirect แล้ว)

---

## 🧠 โครงสร้างไฟล์ (โดยสรุป)
```
.
├── index.html
├── styles.css
├── app.js
├── modules/
│   ├── ui.js
│   ├── auth.js
│   ├── profile.js
│   ├── weight.js
│   ├── meals.js
│   └── period.js
├── tests/
│   └── ui.test.js
├── netlify.toml
├── firestore.rules
├── .eslintrc.json
├── .prettierrc.json
├── .editorconfig
├── package.json
└── .github/
    └── workflows/
        └── ci.yml
```

---

## 💡 คำแนะนำการพัฒนาเชิงคุณภาพ
- แยกโค้ดตามหน้าที่ (UI/Auth/Domain logic) → แก้ง่าย ทดสอบง่าย
- เขียนฟังก์ชัน pure ให้มากที่สุด เพื่อลดการพึ่งพา DOM โดยตรง
- เพิ่ม test ทีละฟีเจอร์ (เช่น คำนวณ progress, format วันที่ ฯลฯ)
- ใช้ Pull Request + CI ตรวจทุกครั้งก่อน merge
- รักษา Security Rules ให้เข้มเสมอ โดยเฉพาะข้อมูลผู้ใช้

---

## ❓ คำถามที่พบบ่อย
**Q: ต้องแยก repo ของ Quality Pack ออกไหม?**  
A: ไม่จำเป็นครับ รวมไว้ repo เดียวใช้งานง่ายสุด และ CI จะทำงานทันที

**Q: ใช้ TypeScript ได้ไหม?**  
A: ได้ครับ โครงสร้างนี้พร้อมเปลี่ยนเป็น TS ได้ในอนาคต (แนะนำใช้ Vite + TS ถ้าจะเริ่ม)

**Q: ต้องมี build step ไหม?**  
A: ตอนนี้ไม่จำเป็น (ใช้ CDN scripts) — แต่ถ้าเพิ่ม TS/SCSS/Bundle ค่อยเพิ่ม build step ได้

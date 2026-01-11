# Multi-Modal Prompt Refinement System

A system that accepts multi-modal inputs (text + files) and refines them into a standardized, structured prompt format for downstream AI processing.

---

## 🚀 Features
- Text input support
- Upload files (Images / PDF / DOC / DOCX / TXT / MD)
- Stores prompt + assets in Supabase
- Calls Supabase Edge Function to refine prompt
- Displays structured refinement output (requirements, constraints, assumptions, ambiguities, deliverables)
- Copy JSON output

---

## 🛠 Tech Stack
- React + TypeScript + Vite
- Tailwind CSS
- Supabase (Database + Storage + Edge Functions)

---

## 📦 Setup Instructions

### 1) Install dependencies
```bash
npm install

2) Create environment file

Create .env inside project root and add:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key


Run project

npm run dev



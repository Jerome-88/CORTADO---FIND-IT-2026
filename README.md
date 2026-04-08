<p align="center">
  <img src="https://raw.githubusercontent.com/Jerome-88/CORTADO---FIND-IT-2026/main/public/logo_nirbaya.png" alt="Logo NIRBAYA" width="200">
  <h1>NIRBAYA</h1>
</p>


[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green.svg)](https://fastapi.tiangolo.com/)
[![Framework](https://img.shields.io/badge/LangChain-RAG-orange.svg)](https://python.langchain.com/)
[![Model](https://img.shields.io/badge/Model-Gemini%20%26%20Gemma-purple.svg)](https://ollama.com/)

**NIRBAYA** adalah sistem asistensi mitigasi bencana cerdas yang dirancang untuk beroperasi dalam kondisi ekstrem. Dengan arsitektur **Hybrid RAG**, NIRBAYA menjamin ketersediaan panduan keselamatan kritis bahkan saat infrastruktur internet lumpuh total pasca-bencana.

## 🚀 Fitur Utama

- **Hybrid-Resilient Engine**: Otomatis beralih antara **Gemini 1.5 Flash** (Online) dan **Gemma-2-2b** via Ollama (Offline) berdasarkan status konektivitas internet.
- **On-Device RAG**: Seluruh basis pengetahuan (SOP BPBD/BNPB) disimpan secara lokal dalam **ChromaDB** untuk menjamin jawaban akurat tanpa halusinasi.
- **Privacy by Design**: Pemrosesan data spasial dan laporan warga dilakukan secara lokal guna menjaga kedaulatan digital dan privasi pengguna.
- **Instructive & Proactive**: Memberikan langkah-langkah penyelamatan darurat yang lugas, tanpa simbol markdown yang rumit, dan proaktif dalam menyarankan prosedur keselamatan tambahan.

## 🏗️ Arsitektur Sistem

Sistem terdiri dari tiga komponen utama yang bekerja secara sinergis:
1. **Frontend (Mobile App)**: Antarmuka pengguna untuk interaksi cepat.
2. **Backend API (FastAPI)**: Mesin pengolah logika dan manajemen konektivitas.
3. **Intelligence Layer**: Kombinasi Model Bahasa Besar (LLM) Cloud dan Lokal yang terintegrasi dengan Vector Database.

## 📁 Struktur Berkas

```text
NIRBAYA_Tahap2_FindIT2026/
├── data/                  # Basis pengetahuan (PDF Panduan Bencana)
├── chroma_db/             # Vector Database (Persistensi Embedding)
├── notebooks/
│   ├── training_main.ipynb # Notebook Master (Ringkasan Pipeline)
│   ├── training_gemini1.ipynb # Evaluasi Model Utama
│   └── training_gemma2.ipynb  # Evaluasi Model Pendukung (Offline)
├── src/
│   ├── main.py            # Entry point FastAPI
│   └── rag_engine.py      # Logika Inti RAG & Hybrid Switching
└── README.md

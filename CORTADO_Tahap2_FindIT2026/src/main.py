from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import rag_engine

app = FastAPI(
    title="NIRBAYA AI Backend",
    description="Backend RAG Offline untuk Chatbot Mitigasi Bencana",
    version="1.0.0"
)

# Inisialisasi RAG chain saat server berjalan
try:
    qa_chain = rag_engine.get_rag_chain()
except Exception as e:
    print(f"Peringatan: Gagal memuat RAG chain pada startup. Pastikan database Chroma sudah terbuat. Error: {e}")
    qa_chain = None

class QueryRequest(BaseModel):
    question: str

class QueryResponse(BaseModel):
    answer: str

@app.post("/ingest")
async def ingest_data():
    success = rag_engine.ingest_documents()
    global qa_chain
    if success:
        # Reload chain agar menggunakan data terbaru
        qa_chain = rag_engine.get_rag_chain()
        return {"message": "Dokumen berhasil diproses dan dimasukkan ke database."}
    else:
        raise HTTPException(status_code=400, detail="Gagal memproses dokumen. Pastikan ada file PDF di folder 'data/'.")

@app.post("/ask", response_model=QueryResponse)
async def ask_nirbaya(request: QueryRequest):
    if not qa_chain:
        raise HTTPException(status_code=500, detail="Sistem RAG belum siap. Silakan lakukan /ingest terlebih dahulu.")
    
    try:
        # Menjalankan inferensi lokal
        result = qa_chain.invoke({"query": request.question})
        return {"answer": result["result"]}
    except ConnectionError:
        # Penanganan error spesifik jika service Ollama mati
        raise HTTPException(
            status_code=503, 
            detail="NIRBAYA saat ini tidak dapat memproses jawaban karena mesin AI (Ollama) terputus."
        )
    except Exception as e:
        # Menangani error Ollama atau error sistem lainnya
        if "connection" in str(e).lower():
             raise HTTPException(status_code=503, detail="Koneksi ke Ollama LLM terputus. Pastikan Ollama berjalan di latar belakang.")
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan internal: {str(e)}")

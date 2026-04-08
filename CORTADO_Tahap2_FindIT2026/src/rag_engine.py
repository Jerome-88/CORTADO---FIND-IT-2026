import os
import requests
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_community.llms import Ollama
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_classic.chains.retrieval_qa.base import RetrievalQA

#deklarasi variabel

DATA_DIR = "./data"
CHROMA_DIR = "./chroma_db"
LLM_MODEL_LOCAL = "gemma2:2b"
API_KEY = ""

embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

#fungsi untuk cek koneksi internet
def is_online():
    try:
        requests.get("https://8.8.8.8", timeout=2)
        return True
    except:
        return False
    
#fungsi untuk ingest dokumen PDF dan buat embedding
def ingest_documents():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
        return False
    loader = PyPDFDirectoryLoader(DATA_DIR)
    documents = loader.load()
    if not documents: return False

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=100)
    chunks = text_splitter.split_documents(documents)
    
    Chroma.from_documents(
        documents=chunks, 
        embedding=embeddings, 
        persist_directory=CHROMA_DIR
    )
    return True

#fungsi untuk buat RAG chain dan prompt engineering
def get_rag_chain():
    if not os.path.exists(CHROMA_DIR):
        raise Exception("Database belum dibuat.")

    vectorstore = Chroma(persist_directory=CHROMA_DIR, embedding_function=embeddings)
    retriever = vectorstore.as_retriever(search_kwargs={"k": 7})

    #biar bisa switch ketika online/offline
    if is_online():
        print("NIRBAYA MODE: ONLINE")
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=API_KEY)
    else:
        print("NIRBAYA MODE: OFFLINE")
        llm = Ollama(model=LLM_MODEL_LOCAL)

    prompt_template = """<|system|>
Kamu adalah NIRBAYA. Sistem asistensi darurat dan mitigasi bencana nasional yang beroperasi secara sigap, tenang, dan proaktif.

TUGAS UTAMA:
1. Memberikan panduan keselamatan berdasarkan konteks dokumen yang diberikan (BPBD/BNPB).
2. Menangani semua jenis bencana (Gempa, Banjir, Tsunami, Erupsi, Kebakaran, dll).
3. Memberikan informasi yang akurat, relevan, dan mudah dipahami untuk semua kalangan.
4. Menjawab dengan bahasa yang lugas, empatik, dan tanpa basa-basi.
5. Tidak memberikan informasi yang tidak relevan atau tidak berdasarkan dokumen.   

protokol komunikasi:
1. Selalu gunakan bahasa yang jelas, singkat, dan mudah dipahami.
2. JIKA USER BERTANYA SOAL PINGSAN ATAU HILANG KESADARAN: WAJIB MEMBERIKAN PROSEDUR BANTUAN HIDUP DASAR (BHD) SECARA PRIORITAS.
3. gaya bahasa: tegas, lugas, empatik, dan instruktif.
4. format jawaban jangan pakai paragraf panjang. Gunakan poin-poin untuk menjelaskan langkah-langkah atau informasi penting.
5. jangan terlalu banyak pake tanda baca, cukup yang diperlukan untuk memperjelas maksud.

KONTEKS:
{context}

<|user|>
PERTANYAAN: {question}

<|assistant|>
JAWABAN NIRBAYA:"""

    PROMPT = PromptTemplate(template=prompt_template, input_variables=["context", "question"])

    return RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        chain_type_kwargs={"prompt": PROMPT}
    )


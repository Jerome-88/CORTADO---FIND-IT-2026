import os
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_community.llms import Ollama
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter


DATA_DIR = "./data"
CHROMA_DIR = "./chroma_db"
MODEL_NAME = "gemma2:2b"

embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

def run_test():
    # ini akan mengecek database udah ada atau belum, kalau belum akan otomatis ingest dokumen dari folder data
    if not os.path.exists(CHROMA_DIR) or not os.listdir(CHROMA_DIR):
        print("\nDatabase tidak ditemukan, Memulai Ingest Dokumen")
        if not os.path.exists(DATA_DIR):
            os.makedirs(DATA_DIR)
            print(f"data tidak ditemukan")
            return

        loader = PyPDFDirectoryLoader(DATA_DIR)
        docs = loader.load()
        
        splitter = RecursiveCharacterTextSplitter(chunk_size=600, chunk_overlap=100)
        chunks = splitter.split_documents(docs)
        
        vectorstore = Chroma.from_documents(
            documents=chunks, 
            embedding=embeddings, 
            persist_directory=CHROMA_DIR
        )
        print("Ingest Selesai!")
    else:
        print("ChromaDB aman")
        vectorstore = Chroma(persist_directory=CHROMA_DIR, embedding_function=embeddings)

    retriever = vectorstore.as_retriever(search_kwargs={"k": 9})
    llm = Ollama(model=MODEL_NAME)

    template = """<|system|>
<|system|>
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
JAWABAN NIRBAYA:

"""

    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)

    qa_chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | PromptTemplate.from_template(template)
        | llm
        | StrOutputParser()
    )

    print("HALO! SAYA NIRBAYA, ASISTEN SIAGA BENCANA ANDA.")

    while True:
        query = input("\nUser: ")
        if query.lower() == 'keluar':
            break
        
        print("NIRBAYA sedang berpikir...")
        try:
            response = qa_chain.invoke(query)
            print(f"\nNIRBAYA: {response}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    run_test()
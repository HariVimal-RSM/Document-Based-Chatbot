from core.document_loader import extract_text_from_file
from core.chunking import split_text_into_chunks
from core.vector_store import add_documents_to_store, get_retriever, get_vector_store
from core.prompt_templates import get_rag_qa_prompt
from core.llm import ask_groq

def ingest_document(file_path: str, filename: str, metadata: dict = None):
    """
    Reads a document, splits it into chunks, embeds them,
    and indexes them in the shared Chroma vector store with metadata.
    """
    print(f"Ingesting document: {filename} from {file_path}")
    
    # 1. Extract text content
    text = extract_text_from_file(file_path)
    if not text:
        print(f"No text extracted from {filename}.")
        return
        
    # 2. Chunk text
    chunks = split_text_into_chunks(text)
    
    # 3. Inject metadata (source file name + any optional metadata)
    for chunk in chunks:
        chunk.metadata["source"] = filename
        if metadata:
            for key, val in metadata.items():
                chunk.metadata[key] = val
        
    # 4. Store in Chroma
    add_documents_to_store(chunks)
    print(f"Finished ingesting {filename}")

def query_documents(question: str, filter_dict: dict = None, include_sources: bool = False):
    """
    Retrieves context for a question from the vector database,
    and runs Q&A via Groq.
    """
    # 1. Get retriever and invoke query
    retriever = get_retriever(filter=filter_dict)
    relevant_docs = retriever.invoke(question)

    # 2. Extract and concatenate context
    context = "\n\n".join([doc.page_content for doc in relevant_docs])

    sources = []
    seen_sources = set()
    import re
    uuid_prefix = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}_", re.I)
    for doc in relevant_docs:
        metadata = getattr(doc, "metadata", {}) or {}
        source = metadata.get("source")
        if not isinstance(source, str) or not source.strip():
            continue
        source = uuid_prefix.sub("", source.strip())
        if source and source not in seen_sources:
            seen_sources.add(source)
            sources.append(source)

    if not context.strip():
        answer = "No relevant context found in the uploaded documents."
    else:
        # 3. Format RAG prompt
        prompt = get_rag_qa_prompt(context, question)

        # 4. Generate answer
        answer = ask_groq(prompt)

    if include_sources:
        return {"answer": answer, "sources": sources}
    return answer

def semantic_search(query: str, filter_dict: dict = None):
    """
    Directly queries similarity matching documents in Chroma.
    """
    db = get_vector_store()
    results = db.similarity_search(query, k=5, filter=filter_dict)
    serialized = []
    for doc in results:
        serialized.append({
            "page_content": doc.page_content,
            "metadata": doc.metadata
        })
    return serialized

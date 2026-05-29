from io import BytesIO

from pypdf import PdfReader


def extract_pages_from_pdf(pdf_bytes: bytes) -> list[dict]:
    try:
        reader = PdfReader(BytesIO(pdf_bytes))
    except Exception as exc:
        raise ValueError("No se pudo leer el PDF.") from exc

    pages_text = []
    for page_number, page in enumerate(reader.pages, start=1):
        page_text = page.extract_text() or ""
        clean_page_text = page_text.strip()

        if clean_page_text:
            pages_text.append(
                {
                    "page": page_number,
                    "text": clean_page_text,
                }
            )

    if not pages_text:
        raise ValueError("No se encontro texto extraible en el PDF.")

    return pages_text


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    pages = extract_pages_from_pdf(pdf_bytes)
    return "\n\n".join(page["text"] for page in pages)

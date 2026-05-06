"""
Arsip Surat OCR Backend
=======================
FastAPI backend that uses PaddleOCR to extract text from uploaded images.

Run:
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Endpoints:
    POST /process-ocr  - Upload an image, get extracted text
    GET  /health       - Health check
"""

import io
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

app = FastAPI(title="Arsip Surat OCR", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy-load PaddleOCR to avoid slow startup on health checks
_ocr_engine = None


def get_ocr_engine():
    global _ocr_engine
    if _ocr_engine is None:
        from paddleocr import PaddleOCR
        _ocr_engine = PaddleOCR(
            use_angle_cls=True,
            lang="id",  # Indonesian language; change to "en" for English
            show_log=False,
        )
    return _ocr_engine


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "arsip-surat-ocr"}


@app.post("/process-ocr")
async def process_ocr(file: UploadFile = File(...)):
    """
    Accept an image file (JPG/PNG), run PaddleOCR, and return extracted text.
    """
    # Validate file type
    allowed_types = {"image/jpeg", "image/png"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Only JPG/PNG allowed.",
        )

    # Read image bytes
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")

    # Save to temp file (PaddleOCR works better with file paths)
    try:
        img = Image.open(io.BytesIO(contents))
        # Convert to RGB if needed (handles RGBA, palette, etc.)
        if img.mode != "RGB":
            img = img.convert("RGB")

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
            img.save(tmp, format="JPEG", quality=95)
            tmp_path = tmp.name
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    # Run OCR
    try:
        ocr = get_ocr_engine()
        result = ocr.ocr(tmp_path, cls=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR processing failed: {str(e)}")
    finally:
        # Clean up temp file
        Path(tmp_path).unlink(missing_ok=True)

    # Extract text from OCR result
    text_lines = []
    if result and result[0]:
        for line in result[0]:
            if line and len(line) >= 2:
                text_lines.append(line[1][0])  # line[1][0] is the recognized text

    full_text = "\n".join(text_lines)

    return {
        "text": full_text,
        "lines": text_lines,
        "line_count": len(text_lines),
        "filename": file.filename,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

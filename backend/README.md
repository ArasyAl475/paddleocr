# Arsip Surat OCR - Python Backend

## Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## API Endpoints

### POST /process-ocr

Upload an image and get OCR text back.

**Request:** `multipart/form-data` with `file` field (JPG/PNG)

**Response:**
```json
{
  "text": "full extracted text",
  "lines": ["line 1", "line 2"],
  "line_count": 2,
  "filename": "surat.jpg"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "arsip-surat-ocr"
}
```

## Notes

- PaddleOCR is lazy-loaded on first request to keep startup fast
- Default language is Indonesian (`lang="id"`). Change to `"en"` for English in `main.py`
- Temp files are cleaned up after processing
- CORS is enabled for all origins

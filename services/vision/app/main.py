import io
import os

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from PIL import Image
from rembg import new_session, remove

MODEL_NAME = os.getenv("REMBG_MODEL", "isnet-general-use")

app = FastAPI(title="Vean Vision Service")
session = new_session(MODEL_NAME)


@app.get("/health")
def health():
    return {"status": "ok", "service": "vean-vision", "model": MODEL_NAME}


@app.post("/remove")
async def remove_background(file: UploadFile = File(...)):
    """Implementa el puerto BackgroundRemover: recibe una imagen y devuelve
    un PNG con canal alfa. El post-procesado (erosion, feather, cutout_quality)
    se agrega en la fase 2 del roadmap."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")

    original_bytes = await file.read()

    try:
        input_image = Image.open(io.BytesIO(original_bytes))
        input_image.load()
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Imagen invalida") from exc

    output_image = remove(input_image, session=session)

    buffer = io.BytesIO()
    output_image.save(buffer, format="PNG")

    return Response(content=buffer.getvalue(), media_type="image/png")

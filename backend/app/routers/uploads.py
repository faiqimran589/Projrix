import time
import cloudinary
import cloudinary.uploader
import cloudinary.utils
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.rate_limit import limiter
from app.models import User

router = APIRouter(prefix="/uploads", tags=["uploads"])

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_BYTES = 5 * 1024 * 1024  # 5MB


def _configure_cloudinary() -> None:
    settings = get_settings()
    if not (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        raise HTTPException(
            status_code=503,
            detail="Cloudinary image upload is not configured",
        )
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


@router.post("/sign")
@limiter.limit("20/minute")
def sign_upload(request: Request, current_user: User = Depends(get_current_user)):
    _configure_cloudinary()
    settings = get_settings()
    timestamp = int(time.time())
    params = {"timestamp": timestamp, "folder": "projrix"}
    signature = cloudinary.utils.api_sign_request(params, settings.CLOUDINARY_API_SECRET)
    return {
        "signature": signature,
        "timestamp": timestamp,
        "folder": "projrix",
        "cloud_name": settings.CLOUDINARY_CLOUD_NAME,
        "api_key": settings.CLOUDINARY_API_KEY,
    }


@router.post("/image")
@limiter.limit("15/minute")
async def upload_image(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and WEBP images are allowed",
        )
    contents = await file.read()
    if len(contents) > MAX_FILE_BYTES:
        raise HTTPException(status_code=400, detail="Image size must not exceed 5MB")

    _configure_cloudinary()
    result = cloudinary.uploader.upload(
        contents,
        folder="projrix",
        resource_type="image",
    )
    return {"url": result["secure_url"], "public_id": result.get("public_id")}

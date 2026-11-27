
import uuid
from pathlib import Path
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db, UPLOAD_PATH
from ..models import GalleryItem, Admin
from ..schemas import (
    GalleryItemResponse,
    GalleryItemUpdate,
)
from ..auth import get_current_admin


router = APIRouter(
    prefix="/api/gallery",
    tags=["Gallery"],
)


# ============================================================
# CONFIGURATION
# ============================================================

MAX_FILE_SIZE = 100 * 1024 * 1024  # 100 MB

IMAGE_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}

VIDEO_TYPES = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
}

ALLOWED_CATEGORIES = {
    "projects",
    "events",
    "site",
    "videos",
    "press",
}


# ============================================================
# FILE HELPERS
# ============================================================

async def save_gallery_file(
    file: UploadFile,
    category: str,
) -> str:

    extension = Path(file.filename or "").suffix.lower()

    allowed_types = {
        **IMAGE_TYPES,
        **VIDEO_TYPES,
    }

    if extension not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file extension.",
        )

    expected_content_type = allowed_types[extension]

    if file.content_type != expected_content_type:
        raise HTTPException(
            status_code=400,
            detail="File type does not match its extension.",
        )

    if category == "videos" and extension not in VIDEO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Videos category only accepts video files.",
        )

    if category != "videos" and extension in VIDEO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Video files must use the videos category.",
        )

    folder = UPLOAD_PATH / "gallery" / category
    folder.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{extension}"
    destination = folder / filename

    total_size = 0

    try:
        with destination.open("wb") as output:

            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="Maximum upload size is 100 MB.",
                    )

                output.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty.",
            )

        # Basic file signature validation for images.
        with destination.open("rb") as saved_file:
            header = saved_file.read(12)

        valid_image = (
            extension in {".jpg", ".jpeg"}
            and header.startswith(b"\xff\xd8\xff")
        ) or (
            extension == ".png"
            and header.startswith(b"\x89PNG\r\n\x1a\n")
        ) or (
            extension == ".webp"
            and header.startswith(b"RIFF")
            and header[8:12] == b"WEBP"
        )

        if extension in IMAGE_TYPES and not valid_image:
            raise HTTPException(
                status_code=400,
                detail="The uploaded image is invalid.",
            )

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    return f"/uploads/gallery/{category}/{filename}"


def delete_gallery_file(file_url: str | None):

    if not file_url:
        return

    prefix = "/uploads/gallery/"

    if not file_url.startswith(prefix):
        return

    relative_path = file_url.removeprefix("/uploads/")
    target = (UPLOAD_PATH / relative_path).resolve()
    gallery_root = (UPLOAD_PATH / "gallery").resolve()

    if target.is_relative_to(gallery_root) and target.is_file():
        target.unlink()


# ============================================================
# PUBLIC GALLERY
# ============================================================

@router.get(
    "",
    response_model=list[GalleryItemResponse],
)
def get_public_gallery(
    category: str | None = None,
    db: Session = Depends(get_db),
):

    query = select(GalleryItem).where(
        GalleryItem.is_published.is_(True)
    )

    if category:

        if category not in ALLOWED_CATEGORIES:
            raise HTTPException(
                status_code=400,
                detail="Invalid gallery category.",
            )

        query = query.where(
            GalleryItem.category == category
        )

    query = query.order_by(
        GalleryItem.display_order.asc(),
        GalleryItem.created_at.desc(),
    )

    return db.scalars(query).all()


# ============================================================
# PUBLIC SINGLE ITEM
# ============================================================

@router.get(
    "/{gallery_id}",
    response_model=GalleryItemResponse,
)
def get_public_gallery_item(
    gallery_id: int,
    db: Session = Depends(get_db),
):

    item = db.scalar(
        select(GalleryItem).where(
            GalleryItem.id == gallery_id,
            GalleryItem.is_published.is_(True),
        )
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gallery item not found.",
        )

    return item


# ============================================================
# ADMIN GALLERY LIST
# ============================================================

@router.get(
    "/admin/all",
    response_model=list[GalleryItemResponse],
)
def get_admin_gallery(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    query = select(GalleryItem).order_by(
        GalleryItem.created_at.desc()
    )

    return db.scalars(query).all()


# ============================================================
# ADMIN UPLOAD
# ============================================================

@router.post(
    "/admin/upload",
    response_model=GalleryItemResponse,
    status_code=201,
)
async def upload_gallery_item(
    title: Annotated[str, Form()],
    category: Annotated[str, Form()],
    media_type: Annotated[str, Form()],
    file: Annotated[UploadFile, File()],
    description: Annotated[str | None, Form()] = None,
    alt_text: Annotated[str | None, Form()] = None,
    display_order: Annotated[int, Form()] = 0,
    is_published: Annotated[bool, Form()] = False,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    title = title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Title is required.",
        )

    if category not in ALLOWED_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail="Invalid gallery category.",
        )

    if media_type not in {"image", "video"}:
        raise HTTPException(
            status_code=400,
            detail="Media type must be image or video.",
        )

    extension = Path(file.filename or "").suffix.lower()

    if media_type == "image" and extension not in IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Please upload a supported image.",
        )

    if media_type == "video" and extension not in VIDEO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Please upload a supported video.",
        )

    if (category == "videos") != (media_type == "video"):
        raise HTTPException(
            status_code=400,
            detail="Use the Videos category for videos and other categories for images.",
        )

    file_url = await save_gallery_file(file, category)

    try:
        item = GalleryItem(
            title=title,
            description=description,
            category=category,
            media_type=media_type,
            file_url=file_url,
            video_url=file_url if media_type == "video" else None,
            alt_text=alt_text,
            display_order=display_order,
            is_published=is_published,
        )

        db.add(item)
        db.commit()
        db.refresh(item)

        return item

    except Exception:
        db.rollback()
        delete_gallery_file(file_url)
        raise


# ============================================================
# ADMIN UPDATE
# ============================================================

@router.put(
    "/admin/{gallery_id}",
    response_model=GalleryItemResponse,
)
def update_gallery_item(
    gallery_id: int,
    data: GalleryItemUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    item = db.get(GalleryItem, gallery_id)

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gallery item not found.",
        )

    changes = data.model_dump(exclude_unset=True)

    new_category = changes.get("category", item.category)

    if new_category not in ALLOWED_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail="Invalid gallery category.",
        )

    for field, value in changes.items():
        setattr(item, field, value)

    if (
        (item.category == "videos") !=
        (item.media_type == "video")
    ):
        raise HTTPException(
            status_code=400,
            detail="Gallery category and media type do not match.",
        )

    db.commit()
    db.refresh(item)

    return item


# ============================================================
# ADMIN PUBLISH / UNPUBLISH
# ============================================================

@router.patch(
    "/admin/{gallery_id}/publish",
    response_model=GalleryItemResponse,
)
def publish_gallery_item(
    gallery_id: int,
    is_published: Annotated[bool, Form()],
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    item = db.get(GalleryItem, gallery_id)

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gallery item not found.",
        )

    item.is_published = is_published

    db.commit()
    db.refresh(item)

    return item


# ============================================================
# ADMIN DELETE
# ============================================================

@router.delete(
    "/admin/{gallery_id}",
)
def delete_gallery_item(
    gallery_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    item = db.get(GalleryItem, gallery_id)

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Gallery item not found.",
        )

    file_url = item.file_url

    db.delete(item)
    db.commit()

    delete_gallery_file(file_url)

    return {
        "message": "Gallery item deleted successfully.",
    }

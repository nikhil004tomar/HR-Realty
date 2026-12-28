import base64
from datetime import datetime
from pathlib import Path
import re
import shutil
from urllib.parse import unquote
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..auth import get_current_admin
from ..database import get_db, UPLOAD_PATH
from ..models import (
    Admin,
    Project,
    ProjectBrochure,
    ProjectDocument,
    ProjectImage,
    ProjectLayoutPlan,
)
from ..schemas import (
    ProjectBrochureResponse,
    ProjectCreate,
    ProjectDocumentResponse,
    ProjectImageResponse,
    ProjectLayoutPlanResponse,
    ProjectLayoutPlanUpsert,
    ProjectResponse,
    ProjectUpdate,
)


router = APIRouter(
    prefix="/api/projects",
    tags=["Projects"],
)


# ============================================================
# GET ALL PROJECTS
# PUBLIC
# ============================================================

@router.get(
    "",
    response_model=list[ProjectResponse],
)
def get_projects(
    db: Session = Depends(get_db),
):

    projects = db.scalars(
        select(Project)
        .options(
            selectinload(Project.images),
            selectinload(Project.layout_plan),
            selectinload(Project.brochure),
            selectinload(Project.documents),
        )
        .order_by(
            Project.created_at.desc()
        )
    ).unique().all()

    return projects


# ============================================================
# GET SINGLE PROJECT BY ID
# PUBLIC
# ============================================================

@router.get(
    "/id/{project_id}",
    response_model=ProjectResponse,
)
def get_project_by_id(
    project_id: int,
    db: Session = Depends(get_db),
):

    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.images),
            selectinload(Project.layout_plan),
            selectinload(Project.brochure),
            selectinload(Project.documents),
        )
        .where(
            Project.id == project_id
        )
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    return project


# ============================================================
# GET SINGLE PROJECT BY SLUG
# PUBLIC
# ============================================================

@router.get(
    "/slug/{slug}",
    response_model=ProjectResponse,
)
def get_project_by_slug(
    slug: str,
    db: Session = Depends(get_db),
):

    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.images),
            selectinload(Project.layout_plan),
            selectinload(Project.brochure),
            selectinload(Project.documents),
        )
        .where(
            Project.slug == slug
        )
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    return project


# ============================================================
# CREATE PROJECT
# ADMIN ONLY
# ============================================================

@router.post(
    "",
    response_model=ProjectResponse,
    status_code=201,
)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    # --------------------------------------------------------
    # Check duplicate slug
    # --------------------------------------------------------

    existing_project = db.scalar(
        select(Project)
        .where(
            Project.slug == project_data.slug
        )
    )

    if existing_project:

        raise HTTPException(
            status_code=409,
            detail="Project with this slug already exists",
        )

    # --------------------------------------------------------
    # Create project
    # --------------------------------------------------------

    project = Project(
        **project_data.model_dump()
    )

    db.add(project)

    db.commit()

    db.refresh(project)

    # --------------------------------------------------------
    # Return project with images
    # --------------------------------------------------------

    result = db.scalar(
        select(Project)
        .options(
            selectinload(Project.images),
            selectinload(Project.layout_plan),
            selectinload(Project.brochure),
            selectinload(Project.documents),
        )
        .where(
            Project.id == project.id
        )
    )

    return result


# ============================================================
# UPDATE PROJECT
# ADMIN ONLY
# ============================================================

@router.put(
    "/{project_id}",
    response_model=ProjectResponse,
)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    # --------------------------------------------------------
    # Find project
    # --------------------------------------------------------

    project = db.get(
        Project,
        project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    # --------------------------------------------------------
    # Check duplicate slug
    # --------------------------------------------------------

    data = project_data.model_dump(
        exclude_unset=True
    )

    new_slug = data.get(
        "slug",
        project.slug,
    )

    existing_project = db.scalar(
        select(Project)
        .where(
            Project.slug == new_slug,
            Project.id != project_id,
        )
    )

    if existing_project:

        raise HTTPException(
            status_code=409,
            detail="Another project already uses this slug",
        )

    # --------------------------------------------------------
    # Update fields
    # --------------------------------------------------------

    for key, value in data.items():

        setattr(
            project,
            key,
            value,
        )

    db.commit()

    db.refresh(project)

    # --------------------------------------------------------
    # Return updated project
    # --------------------------------------------------------

    result = db.scalar(
        select(Project)
        .options(
            selectinload(Project.images),
            selectinload(Project.layout_plan),
            selectinload(Project.brochure),
            selectinload(Project.documents),
        )
        .where(
            Project.id == project.id
        )
    )

    return result


# ============================================================
# DELETE PROJECT
# ADMIN ONLY
# ============================================================

@router.delete(
    "/{project_id}",
    status_code=204,
)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    project = db.get(
        Project,
        project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    # --------------------------------------------------------
    # Delete physical project images
    # --------------------------------------------------------

    project_directory = (
        UPLOAD_PATH
        / "projects"
        / project.slug
    )

    if project_directory.exists():

        shutil.rmtree(
            project_directory
        )

    # --------------------------------------------------------
    # Delete database project
    # --------------------------------------------------------

    db.delete(project)

    db.commit()

    return None


# ============================================================
# GET PROJECT IMAGES
# ADMIN ONLY
# ============================================================

@router.get(
    "/{project_id}/images",
    response_model=list[ProjectImageResponse],
)
def get_project_images(
    project_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    # --------------------------------------------------------
    # Check project
    # --------------------------------------------------------

    project = db.get(
        Project,
        project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    # --------------------------------------------------------
    # Get images
    # --------------------------------------------------------

    images = db.scalars(
        select(ProjectImage)
        .where(
            ProjectImage.project_id == project_id
        )
        .order_by(
            ProjectImage.sort_order.asc(),
            ProjectImage.id.asc(),
        )
    ).all()

    return images


# ============================================================
# UPLOAD PROJECT IMAGE
# ADMIN ONLY
# ============================================================

@router.post(
    "/{project_id}/images",
    response_model=ProjectImageResponse,
    status_code=201,
)
def upload_project_image(
    project_id: int,
    file: UploadFile = File(...),
    alt_text: str | None = None,
    sort_order: int | None = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    # --------------------------------------------------------
    # Check project
    # --------------------------------------------------------

    project = db.get(
        Project,
        project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    # --------------------------------------------------------
    # Check image type
    # --------------------------------------------------------

    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
    }

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail=(
                "Only JPG, PNG, WEBP and AVIF "
                "images are allowed"
            ),
        )

    # --------------------------------------------------------
    # Check file size
    # --------------------------------------------------------

    max_size = 10 * 1024 * 1024

    file.file.seek(0, 2)

    file_size = file.file.tell()

    file.file.seek(0)

    if file_size > max_size:

        raise HTTPException(
            status_code=400,
            detail="Image must be smaller than 10MB",
        )

    # --------------------------------------------------------
    # Create project directory
    # --------------------------------------------------------

    project_directory = (
        UPLOAD_PATH
        / "projects"
        / project.slug
    )

    project_directory.mkdir(
        parents=True,
        exist_ok=True,
    )

    # --------------------------------------------------------
    # Determine extension
    # --------------------------------------------------------

    original_name = (
        file.filename
        or "image"
    )

    extension = Path(
        original_name
    ).suffix.lower()

    if extension not in {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
        ".avif",
    }:

        extension = ".webp"

    # --------------------------------------------------------
    # Determine next image number
    # --------------------------------------------------------

    existing_count = db.scalar(
        select(
            func.count(ProjectImage.id)
        )
        .where(
            ProjectImage.project_id == project_id
        )
    )

    next_number = (
        existing_count + 1
    )

    # --------------------------------------------------------
    # Create filename
    # --------------------------------------------------------

    filename = (
        f"{project.slug}"
        f"-{next_number}"
        f"{extension}"
    )

    destination = (
        project_directory
        / filename
    )

    # --------------------------------------------------------
    # Save physical file
    # --------------------------------------------------------

    try:

        with destination.open(
            "wb"
        ) as buffer:

            shutil.copyfileobj(
                file.file,
                buffer,
            )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Failed to save image: {error}"
            ),
        )

    # --------------------------------------------------------
    # Determine sort order
    # --------------------------------------------------------

    if sort_order is None:

        max_sort_order = db.scalar(
            select(
                func.max(
                    ProjectImage.sort_order
                )
            )
            .where(
                ProjectImage.project_id
                == project_id
            )
        )

        if max_sort_order is None:

            sort_order = 1

        else:

            sort_order = (
                max_sort_order + 1
            )

    # --------------------------------------------------------
    # Save image in MySQL
    # --------------------------------------------------------

    image = ProjectImage(
        project_id=project_id,

        image_url=(
            f"/uploads/projects/"
            f"{project.slug}/"
            f"{filename}"
        ),

        alt_text=alt_text,

        sort_order=sort_order,
    )

    db.add(image)

    db.commit()

    db.refresh(image)

    return image


# ============================================================
# DELETE PROJECT IMAGE
# ADMIN ONLY
# ============================================================

@router.delete(
    "/images/{image_id}",
    status_code=204,
)
def delete_project_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):

    # --------------------------------------------------------
    # Find image
    # --------------------------------------------------------

    image = db.get(
        ProjectImage,
        image_id,
    )

    if not image:

        raise HTTPException(
            status_code=404,
            detail="Image not found",
        )

    # --------------------------------------------------------
    # Delete physical file
    # --------------------------------------------------------

    if image.image_url:

        relative_path = (
            image.image_url
            .removeprefix(
                "/uploads/"
            )
        )

        image_path = (
            UPLOAD_PATH
            / relative_path
        )

        if image_path.exists():

            image_path.unlink()

    # --------------------------------------------------------
    # Delete database record
    # --------------------------------------------------------

    db.delete(image)

    db.commit()

    return None


# ============================================================
# HELPER — SAVE LAYOUT PLAN IMAGE DATA URL
# ============================================================

def _save_layout_plan_image(
    project_slug: str,
    data_url: str,
) -> str:
    base64_match = re.match(
        r"^data:image/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$",
        data_url,
        flags=re.DOTALL,
    )

    project_dir = UPLOAD_PATH / "projects" / project_slug
    project_dir.mkdir(parents=True, exist_ok=True)

    if base64_match:
        mime_ext = base64_match.group(1)
        ext = "svg" if mime_ext == "svg+xml" else ("jpg" if mime_ext == "jpeg" else mime_ext)
        raw_bytes = base64.b64decode(base64_match.group(2))
        filename = f"layout-plan.{ext}"
        (project_dir / filename).write_bytes(raw_bytes)
        version = int(datetime.utcnow().timestamp())
        return f"/uploads/projects/{project_slug}/{filename}?v={version}"

    if data_url.startswith("data:image/svg+xml;charset=utf-8,"):
        svg_text = unquote(
            data_url.removeprefix("data:image/svg+xml;charset=utf-8,")
        )
        filename = "layout-plan.svg"
        (project_dir / filename).write_text(svg_text, encoding="utf-8")
        version = int(datetime.utcnow().timestamp())
        return f"/uploads/projects/{project_slug}/{filename}?v={version}"

    raise HTTPException(
        status_code=400,
        detail="Unsupported layout plan image format.",
    )


# ============================================================
# GET PROJECT LAYOUT PLAN
# PUBLIC (VIEWER)
# ============================================================

@router.get(
    "/{project_id}/layout-plan",
    response_model=ProjectLayoutPlanResponse | None,
)
def get_project_layout_plan(
    project_id: int,
    db: Session = Depends(get_db),
):
    plan = db.scalar(
        select(ProjectLayoutPlan).where(
            ProjectLayoutPlan.project_id == project_id
        )
    )

    return plan


# ============================================================
# SAVE / UPDATE PROJECT LAYOUT PLAN
# ADMIN ONLY
# ============================================================

@router.put(
    "/{project_id}/layout-plan",
    response_model=ProjectLayoutPlanResponse,
)
def upsert_project_layout_plan(
    project_id: int,
    payload: ProjectLayoutPlanUpsert,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    if payload.plan_width <= 0 or payload.plan_height <= 0:
        raise HTTPException(
            status_code=400,
            detail="Plan dimensions must be positive.",
        )

    existing = db.scalar(
        select(ProjectLayoutPlan).where(
            ProjectLayoutPlan.project_id == project_id
        )
    )

    resolved_url = (payload.plan_image_url or "").strip()

    if payload.plan_image_data_url:
        resolved_url = _save_layout_plan_image(
            project.slug,
            payload.plan_image_data_url,
        )
    elif resolved_url.startswith("data:image/"):
        resolved_url = _save_layout_plan_image(
            project.slug,
            resolved_url,
        )

    if not resolved_url and existing:
        resolved_url = existing.plan_image_url

    if not resolved_url:
        raise HTTPException(
            status_code=400,
            detail="Layout plan image is required.",
        )

    serialized_plots = [plot.model_dump() for plot in payload.plots]

    if existing:
        existing.plan_image_url = resolved_url
        existing.plan_width = payload.plan_width
        existing.plan_height = payload.plan_height
        existing.plots = serialized_plots
        db.commit()
        db.refresh(existing)
        return existing

    plan = ProjectLayoutPlan(
        project_id=project_id,
        plan_image_url=resolved_url,
        plan_width=payload.plan_width,
        plan_height=payload.plan_height,
        plots=serialized_plots,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


# ============================================================
# DELETE PROJECT LAYOUT PLAN
# ADMIN ONLY
# ============================================================

@router.delete(
    "/{project_id}/layout-plan",
    status_code=204,
)
def delete_project_layout_plan(
    project_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    plan = db.scalar(
        select(ProjectLayoutPlan).where(
            ProjectLayoutPlan.project_id == project_id
        )
    )

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Layout plan not found",
        )

    db.delete(plan)
    db.commit()
    return None


# ============================================================
# HELPER — DELETE BROCHURE FILE SAFELY
# ============================================================

MAX_BROCHURE_SIZE = 100 * 1024 * 1024  # 100 MB


def _delete_brochure_file(file_url: str | None) -> None:
    if not file_url or not file_url.startswith("/uploads/projects/"):
        return

    relative_path = file_url.removeprefix("/uploads/")
    target_path = (UPLOAD_PATH / relative_path).resolve()
    uploads_root = (UPLOAD_PATH / "projects").resolve()

    if uploads_root not in target_path.parents:
        return

    if target_path.is_file():
        target_path.unlink()


# ============================================================
# GET PROJECT BROCHURE / PROPOSAL
# PUBLIC
# ============================================================

@router.get(
    "/{project_id}/brochure",
    response_model=ProjectBrochureResponse | None,
)
def get_project_brochure(
    project_id: int,
    db: Session = Depends(get_db),
):
    brochure = db.scalar(
        select(ProjectBrochure).where(
            ProjectBrochure.project_id == project_id
        )
    )
    return brochure


# ============================================================
# UPLOAD / REPLACE PROJECT BROCHURE / PROPOSAL PDF
# ADMIN ONLY
# ============================================================

async def _read_and_store_project_pdf(
    project_slug: str,
    file: UploadFile,
    prefix: str,
) -> tuple[str, str, int]:
    """Validate an uploaded PDF file, stream it under the project directory, and return (file_url, original_name, size)."""
    original_name = (file.filename or f"{prefix}.pdf").strip()
    if not original_name.lower().endswith(".pdf") and (
        file.content_type or ""
    ).lower() != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed.",
        )

    project_dir = UPLOAD_PATH / "projects" / project_slug
    project_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{prefix}-{uuid4().hex[:10]}.pdf"
    file_path = project_dir / filename
    total_size = 0

    try:
        with file_path.open("wb") as output:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break

                total_size += len(chunk)
                if total_size > MAX_BROCHURE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="PDF file exceeds the 100 MB size limit.",
                    )

                output.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF file is empty.",
            )

        with file_path.open("rb") as saved_file:
            header = saved_file.read(64)

        if not header.lstrip().startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file format.",
            )
    except Exception:
        if file_path.exists():
            file_path.unlink(missing_ok=True)
        raise

    file_url = f"/uploads/projects/{project_slug}/{filename}"
    return file_url, original_name, total_size


@router.post(
    "/{project_id}/brochure",
    response_model=ProjectBrochureResponse,
)
async def upload_project_brochure(
    project_id: int,
    file: UploadFile = File(...),
    title: str = Form("Project Brochure & Investment Proposal"),
    description: str | None = Form(None),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    file_url, original_name, size_bytes = await _read_and_store_project_pdf(
        project.slug,
        file,
        "brochure",
    )
    clean_title = title.strip() or "Project Brochure & Investment Proposal"
    clean_description = description.strip() if description else None

    existing = db.scalar(
        select(ProjectBrochure).where(
            ProjectBrochure.project_id == project_id
        )
    )

    if existing:
        old_url = existing.file_url
        existing.title = clean_title
        existing.description = clean_description
        existing.file_url = file_url
        existing.original_name = original_name
        existing.file_size_bytes = size_bytes
        db.commit()
        db.refresh(existing)
        _delete_brochure_file(old_url)
        return existing

    brochure = ProjectBrochure(
        project_id=project_id,
        title=clean_title,
        description=clean_description,
        file_url=file_url,
        original_name=original_name,
        file_size_bytes=size_bytes,
    )
    db.add(brochure)
    db.commit()
    db.refresh(brochure)
    return brochure


# ============================================================
# DELETE PROJECT BROCHURE / PROPOSAL
# ADMIN ONLY
# ============================================================

@router.delete(
    "/{project_id}/brochure",
    status_code=204,
)
def delete_project_brochure(
    project_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    brochure = db.scalar(
        select(ProjectBrochure).where(
            ProjectBrochure.project_id == project_id
        )
    )
    if not brochure:
        raise HTTPException(
            status_code=404,
            detail="Brochure not found",
        )

    old_url = brochure.file_url
    db.delete(brochure)
    db.commit()
    _delete_brochure_file(old_url)
    return None


# ============================================================
# LIST PROJECT PDF DOCUMENTS (BROCHURE, PAYMENT PLAN, PROPOSAL)
# PUBLIC
# ============================================================

@router.get(
    "/{project_id}/documents",
    response_model=list[ProjectDocumentResponse],
)
def get_project_documents(
    project_id: int,
    db: Session = Depends(get_db),
):
    docs = db.scalars(
        select(ProjectDocument)
        .where(ProjectDocument.project_id == project_id)
        .order_by(ProjectDocument.sort_order, ProjectDocument.id)
    ).all()
    return docs


# ============================================================
# UPLOAD PROJECT PDF DOCUMENT (PAYMENT PLAN / PROPOSAL / EXTRA)
# ADMIN ONLY
# ============================================================

@router.post(
    "/{project_id}/documents",
    response_model=ProjectDocumentResponse,
    status_code=201,
)
async def upload_project_document(
    project_id: int,
    file: UploadFile = File(...),
    title: str = Form("Project Document"),
    doc_type: str = Form("Payment Plan"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    file_url, original_name, size_bytes = await _read_and_store_project_pdf(
        project.slug,
        file,
        "document",
    )

    max_order = db.scalar(
        select(func.coalesce(func.max(ProjectDocument.sort_order), -1)).where(
            ProjectDocument.project_id == project_id
        )
    )
    next_order = (max_order if max_order is not None else -1) + 1

    doc = ProjectDocument(
        project_id=project_id,
        title=title.strip() or original_name,
        doc_type=doc_type.strip() or "Brochure",
        file_url=file_url,
        original_name=original_name,
        file_size_bytes=size_bytes,
        sort_order=next_order,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


# ============================================================
# DELETE PROJECT PDF DOCUMENT
# ADMIN ONLY
# ============================================================

@router.delete(
    "/{project_id}/documents/{document_id}",
    status_code=204,
)
def delete_project_document(
    project_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    doc = db.scalar(
        select(ProjectDocument).where(
            ProjectDocument.id == document_id,
            ProjectDocument.project_id == project_id,
        )
    )
    if not doc:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    old_url = doc.file_url
    db.delete(doc)
    db.commit()
    _delete_brochure_file(old_url)
    return None
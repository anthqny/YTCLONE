from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import Category, Video
from app.schemas import CategoryCreate

router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


@router.post("/")
def create_category(
    category_data: CategoryCreate,
    session: Session = Depends(get_session)
):
    category = Category(name=category_data.name)

    session.add(category)
    session.commit()
    session.refresh(category)

    return category


@router.get("/")
def get_categories(
    session: Session = Depends(get_session)
):
    categories = session.exec(
        select(Category)
    ).all()

    return categories


@router.get("/{category_id}")
def get_category(
    category_id: int,
    session: Session = Depends(get_session)
):
    category = session.get(Category, category_id)

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category


@router.get("/{category_id}/videos")
def get_category_videos(
    category_id: int,
    session: Session = Depends(get_session)
):
    videos = session.exec(
        select(Video).where(Video.category_id == category_id)
    ).all()

    return videos
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlmodel import Session, select
from sqlalchemy.orm import selectinload
from datetime import datetime
import random

from app.database import get_session
from app.models import Video, User, Category
from app.s3 import upload_file_to_s3

router = APIRouter(
    prefix="/videos",
    tags=["Videos"]
)


def serialize_video(video):
    return {
        "id": video.id,
        "title": video.title,
        "description": video.description,
        "video_url": video.video_url,
        "thumbnail_url": video.thumbnail_url,
        "created_at": video.created_at,
        "user_id": video.user_id,
        "category_id": video.category_id,

        "user": {
            "id": video.user.id,
            "username": video.user.username,
            "profile_image": video.user.profile_image
        } if video.user else None,

        "category": {
            "id": video.category.id,
            "name": video.category.name
        } if video.category else None
    }


@router.post("/upload")
async def upload_video(
    title: str = Form(...),
    description: str = Form(...),
    user_id: int = Form(...),
    category_id: int = Form(...),
    video: UploadFile = File(...),
    thumbnail: UploadFile = File(...),
    session: Session = Depends(get_session)
):
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    category = session.get(Category, category_id)

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    video_url = upload_file_to_s3(
        video.file,
        video.filename,
        "videos"
    )

    thumbnail_url = upload_file_to_s3(
        thumbnail.file,
        thumbnail.filename,
        "thumbnails"
    )

    new_video = Video(
        title=title,
        description=description,
        video_url=video_url,
        thumbnail_url=thumbnail_url,
        created_at=datetime.utcnow(),
        user_id=user_id,
        category_id=category_id
    )

    session.add(new_video)
    session.commit()
    session.refresh(new_video)

    video_data = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.id == new_video.id)
    ).first()

    return serialize_video(video_data)


@router.get("/")
def get_videos(session: Session = Depends(get_session)):
    videos = session.exec(
        select(Video).options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
    ).all()

    return [serialize_video(video) for video in videos]


@router.get("/recent")
def get_recent_videos(session: Session = Depends(get_session)):
    videos = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .order_by(Video.created_at.desc())
    ).all()

    return [serialize_video(video) for video in videos]


@router.get("/search")
def search_videos(
    title: str,
    session: Session = Depends(get_session)
):
    videos = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.title.contains(title))
    ).all()

    return [serialize_video(video) for video in videos]


@router.get("/category/{category_id}")
def get_videos_by_category(
    category_id: int,
    session: Session = Depends(get_session)
):
    videos = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.category_id == category_id)
    ).all()

    return [serialize_video(video) for video in videos]


@router.get("/recommended")
def get_recommended_videos(session: Session = Depends(get_session)):
    videos = session.exec(
        select(Video).options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
    ).all()

    random.shuffle(videos)

    return [serialize_video(video) for video in videos[:10]]


@router.get("/recommendations/{category_id}")
def get_recommendations_by_category(
    category_id: int,
    session: Session = Depends(get_session)
):
    videos = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.category_id == category_id)
    ).all()

    random.shuffle(videos)

    return [serialize_video(video) for video in videos[:10]]


@router.get("/{video_id}")
def get_video(
    video_id: int,
    session: Session = Depends(get_session)
):
    video = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.id == video_id)
    ).first()

    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    return serialize_video(video)


@router.put("/{video_id}")
def update_video(
    video_id: int,
    title: str = Form(...),
    description: str = Form(...),
    category_id: int = Form(...),
    session: Session = Depends(get_session)
):
    video = session.get(Video, video_id)

    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    category = session.get(Category, category_id)

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    video.title = title
    video.description = description
    video.category_id = category_id

    session.add(video)
    session.commit()
    session.refresh(video)

    video_data = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.id == video.id)
    ).first()

    return serialize_video(video_data)


@router.put("/{video_id}/thumbnail")
def update_thumbnail(
    video_id: int,
    thumbnail: UploadFile = File(...),
    session: Session = Depends(get_session)
):
    video = session.get(Video, video_id)

    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    thumbnail_url = upload_file_to_s3(
        thumbnail.file,
        thumbnail.filename,
        "thumbnails"
    )

    video.thumbnail_url = thumbnail_url

    session.add(video)
    session.commit()
    session.refresh(video)

    video_data = session.exec(
        select(Video)
        .options(
            selectinload(Video.user),
            selectinload(Video.category)
        )
        .where(Video.id == video.id)
    ).first()

    return serialize_video(video_data)


@router.delete("/{video_id}")
def delete_video(
    video_id: int,
    session: Session = Depends(get_session)
):
    video = session.get(Video, video_id)

    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    session.delete(video)
    session.commit()

    return {
        "message": "Video deleted"
    }
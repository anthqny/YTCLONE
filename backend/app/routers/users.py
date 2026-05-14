from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlmodel import Session, select

from app.database import get_session
from app.models import User, Video
from app.schemas import UserCreate, UserLogin
from app.auth import hash_password, verify_password
from app.s3 import upload_file_to_s3

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.post("/register")
def register(
    user_data: UserCreate,
    session: Session = Depends(get_session)
):
    existing_user = session.exec(
        select(User).where(User.email == user_data.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    user = User(
        username=user_data.username,
        email=user_data.email,
        password=hash_password(user_data.password)
    )

    session.add(user)
    session.commit()
    session.refresh(user)

    return {
        "message": "User created",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile_image": user.profile_image
        }
    }


@router.post("/login")
def login(
    login_data: UserLogin,
    session: Session = Depends(get_session)
):
    user = session.exec(
        select(User).where(User.email == login_data.email)
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    valid_password = verify_password(
        login_data.password,
        user.password
    )

    if not valid_password:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile_image": user.profile_image
        }
    }


@router.get("/{user_id}")
def get_user(
    user_id: int,
    session: Session = Depends(get_session)
):
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "profile_image": user.profile_image
    }


@router.get("/{user_id}/videos")
def get_user_videos(
    user_id: int,
    session: Session = Depends(get_session)
):
    videos = session.exec(
        select(Video).where(Video.user_id == user_id)
    ).all()

    return videos


@router.put("/{user_id}/profile-image")
def update_profile_image(
    user_id: int,
    image: UploadFile = File(...),
    session: Session = Depends(get_session)
):
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    image_url = upload_file_to_s3(
        image.file,
        image.filename,
        "profiles"
    )

    user.profile_image = image_url

    session.add(user)
    session.commit()
    session.refresh(user)

    return user
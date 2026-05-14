from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models import Comment, User, Video
from app.schemas import CommentCreate, CommentUpdate

router = APIRouter(
    prefix="/comments",
    tags=["Comments"]
)


def comment_response(comment: Comment, user: User):
    return {
        "id": comment.id,
        "content": comment.content,
        "created_at": comment.created_at,
        "user_id": comment.user_id,
        "video_id": comment.video_id,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile_image": user.profile_image
        }
    }


@router.get("/video/{video_id}")
def get_comments_by_video(
    video_id: int,
    session: Session = Depends(get_session)
):
    comments = session.exec(
        select(Comment).where(Comment.video_id == video_id)
    ).all()

    result = []

    for comment in comments:
        user = session.get(User, comment.user_id)

        if user:
            result.append(comment_response(comment, user))

    return result


@router.post("/")
def create_comment(
    comment_data: CommentCreate,
    session: Session = Depends(get_session)
):
    user = session.get(User, comment_data.user_id)

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    video = session.get(Video, comment_data.video_id)

    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    comment = Comment(
        content=comment_data.content,
        user_id=comment_data.user_id,
        video_id=comment_data.video_id
    )

    session.add(comment)
    session.commit()
    session.refresh(comment)

    return comment_response(comment, user)


@router.put("/{comment_id}")
def update_comment(
    comment_id: int,
    comment_data: CommentUpdate,
    session: Session = Depends(get_session)
):
    comment = session.get(Comment, comment_id)

    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")

    comment.content = comment_data.content

    session.add(comment)
    session.commit()
    session.refresh(comment)

    user = session.get(User, comment.user_id)

    return comment_response(comment, user)


@router.delete("/{comment_id}")
def delete_comment(
    comment_id: int,
    session: Session = Depends(get_session)
):
    comment = session.get(Comment, comment_id)

    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")

    session.delete(comment)
    session.commit()

    return {
        "message": "Comment deleted"
    }
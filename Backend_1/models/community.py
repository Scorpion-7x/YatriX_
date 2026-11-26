from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

PostType = Literal["post", "question", "tip", "gem", "update", "poll"]


class CreateCommunityRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    region: str | None = Field(default=None, max_length=150)
    description: str | None = Field(default=None, max_length=500)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class CreatePostRequest(BaseModel):
    post_type: PostType = "post"
    title: str = Field(min_length=3, max_length=150)
    body: str = Field(default="", max_length=5000)
    media_url: str | None = Field(default=None, max_length=1000)
    poll_options: list[str] = []

    @field_validator("media_url")
    @classmethod
    def check_url(cls, v):
        if v is None or v.strip() == "":
            return None
        v = v.strip()
        if not (v.startswith("http://") or v.startswith("https://")):
            raise ValueError("photo/video link must start with http:// or https://")
        return v

    @model_validator(mode="after")
    def check_poll(self):
        options = [o.strip() for o in self.poll_options if o.strip()]
        if self.post_type == "poll":
            if not 2 <= len(options) <= 6:
                raise ValueError("a poll needs 2 to 6 options")
            if len({o.lower() for o in options}) != len(options):
                raise ValueError("poll options must be different")
            if any(len(o) > 100 for o in options):
                raise ValueError("each poll option can be at most 100 characters")
        elif options:
            raise ValueError("only polls can have options")
        self.poll_options = options
        return self


class VoteRequest(BaseModel):
    value: Literal[-1, 0, 1]  # 0 removes your vote


class CommentRequest(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class PollVoteRequest(BaseModel):
    option_id: str


class AcceptAnswerRequest(BaseModel):
    comment_id: str | None = None  # None clears the accepted answer

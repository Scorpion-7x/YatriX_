from pydantic import BaseModel, Field


class SavePlaceRequest(BaseModel):
    # user_id is taken from the login token; still accepted for older clients
    user_id: str | None = None
    name: str = Field(min_length=1, max_length=150)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    category: str = Field(min_length=1, max_length=30)

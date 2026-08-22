from pydantic import BaseModel


class SavePlaceRequest(BaseModel):
    user_id: str
    name: str
    latitude: float
    longitude: float
    category: str
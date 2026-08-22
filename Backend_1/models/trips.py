from pydantic import BaseModel


class CreateTripRequest(BaseModel):
    user_id: str
    destination: str
    start_location: str
    start_date: str
    end_date: str


class UpdateTripRequest(BaseModel):
    destination: str | None = None
    start_location: str | None = None
    start_date: str | None = None
    end_date: str | None = None
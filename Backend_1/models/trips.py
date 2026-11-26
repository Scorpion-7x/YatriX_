from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, model_validator

TravelType = Literal["self", "solo", "couple", "family", "group", "agency"]
Interest = Literal["culture", "nature", "adventure", "food", "shopping", "spiritual", "nightlife", "relaxation"]


class CreateTripRequest(BaseModel):
    # user_id is taken from the login token; still accepted for older clients
    user_id: str | None = None
    destination: str = Field(min_length=1, max_length=150)
    start_location: str = Field(min_length=1, max_length=150)
    start_date: date
    end_date: date

    # Smart planning preferences (all optional)
    budget: int | None = Field(default=None, ge=0, le=100_000_000)
    travellers: int = Field(default=1, ge=1, le=50)
    travel_type: TravelType = "self"
    interests: list[Interest] = []

    @model_validator(mode="after")
    def check_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")
        if (self.end_date - self.start_date).days > 60:
            raise ValueError("trips can be at most 60 days long")
        return self


class UpdateTripRequest(BaseModel):
    destination: str | None = Field(default=None, min_length=1, max_length=150)
    start_location: str | None = Field(default=None, min_length=1, max_length=150)
    start_date: date | None = None
    end_date: date | None = None
    budget: int | None = Field(default=None, ge=0, le=100_000_000)
    travellers: int | None = Field(default=None, ge=1, le=50)
    travel_type: TravelType | None = None
    interests: list[Interest] | None = None


Slot = Literal["morning", "afternoon", "evening"]


class PlanItemRequest(BaseModel):
    day_number: int = Field(ge=1)
    slot: Slot
    title: str = Field(min_length=1, max_length=200)
    notes: str | None = Field(default=None, max_length=1000)
    is_indoor: bool = True


class UpdatePlanItemRequest(BaseModel):
    day_number: int | None = Field(default=None, ge=1)
    slot: Slot | None = None
    title: str | None = Field(default=None, min_length=1, max_length=200)
    notes: str | None = Field(default=None, max_length=1000)


class SwapItemsRequest(BaseModel):
    item_a: str
    item_b: str


class ReplaceItemRequest(BaseModel):
    item_id: str
    backup_id: str

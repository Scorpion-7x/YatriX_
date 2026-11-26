from pydantic import BaseModel, EmailStr, Field


class AddMemberRequest(BaseModel):
    email: EmailStr


class UpdateShareRequest(BaseModel):
    share_amount: int = Field(ge=0, le=100_000_000)


class CreateOrderRequest(BaseModel):
    trip_id: str = Field(min_length=1, max_length=20)
    # Leave empty to pay everything you still owe
    amount: int | None = Field(default=None, ge=1, le=500_000)
    note: str | None = Field(default=None, max_length=120)


class VerifyPaymentRequest(BaseModel):
    payment_id: str = Field(min_length=1, max_length=20)        # our PAY-... id
    razorpay_order_id: str = Field(min_length=1, max_length=60)
    razorpay_payment_id: str = Field(min_length=1, max_length=60)
    razorpay_signature: str = Field(default="", max_length=128)


class FailPaymentRequest(BaseModel):
    payment_id: str = Field(min_length=1, max_length=20)
    reason: str | None = Field(default=None, max_length=200)

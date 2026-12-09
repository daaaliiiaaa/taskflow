from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

Priority = Literal["low", "medium", "high"]
Status = Literal["todo", "doing", "done"]


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class StepOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    position: int
    text: str
    done: bool


class StepUpdate(BaseModel):
    done: bool


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    description: str = Field("", max_length=500)
    priority: Priority = "medium"
    status: Status = "todo"
    start_date: date | None = None
    end_date: date | None = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("End date cannot be before start date")
        return self


class TaskUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = Field(None, max_length=500)
    priority: Priority | None = None
    status: Status | None = None
    start_date: date | None = None
    end_date: date | None = None


class Task(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    priority: Priority
    status: Status
    start_date: date | None
    end_date: date | None
    steps: list[StepOut] = []


class Stats(BaseModel):
    todo: int
    doing: int
    done: int
    outdated: int


class DraftIn(BaseModel):
    text: str = Field(min_length=3, max_length=300)


class DraftOut(BaseModel):
    title: str
    description: str
    priority: Priority
    end_date: date | None

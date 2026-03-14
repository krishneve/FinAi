from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship, DeclarativeBase
from datetime import datetime


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(100), nullable=False)
    email      = Column(String(100), unique=True, index=True, nullable=False)
    password   = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")
    forecasts    = relationship("Forecast",    back_populates="user", cascade="all, delete-orphan")
    tips         = relationship("AiTip",       back_populates="user", cascade="all, delete-orphan")
    budgets      = relationship("Budget",      back_populates="user", cascade="all, delete-orphan")


class Transaction(Base):
    __tablename__ = "transactions"
    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id"), nullable=False)
    date        = Column(Date, nullable=False)
    description = Column(Text, nullable=False)
    amount      = Column(Float, nullable=False)
    type        = Column(String(10), nullable=False)
    category    = Column(String(50), default="Other")
    created_at  = Column(DateTime, default=datetime.utcnow)
    user        = relationship("User", back_populates="transactions")


class Forecast(Base):
    __tablename__ = "forecasts"
    id               = Column(Integer, primary_key=True, index=True)
    user_id          = Column(Integer, ForeignKey("users.id"), nullable=False)
    month            = Column(String(20), nullable=False)
    predicted_amount = Column(Float)
    upper_bound      = Column(Float)
    lower_bound      = Column(Float)
    created_at       = Column(DateTime, default=datetime.utcnow)
    user             = relationship("User", back_populates="forecasts")


class AiTip(Base):
    __tablename__ = "ai_tips"
    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=False)
    tip        = Column(Text, nullable=False)
    category   = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="tips")


class Budget(Base):
    __tablename__ = "budgets"
    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=False)
    category   = Column(String(50), nullable=False)
    limit      = Column(Float, nullable=False)
    month      = Column(String(7), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="budgets")

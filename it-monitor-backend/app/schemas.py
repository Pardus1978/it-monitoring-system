from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Auth
class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str = "user"

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Device
class DeviceCreate(BaseModel):
    name: str
    device_type: str
    ip_address: Optional[str] = None
    mac_address: Optional[str] = None
    os: Optional[str] = None
    location: Optional[str] = None
    department: Optional[str] = None
    description: Optional[str] = None

class DeviceUpdate(BaseModel):
    name: Optional[str] = None
    device_type: Optional[str] = None
    ip_address: Optional[str] = None
    mac_address: Optional[str] = None
    os: Optional[str] = None
    location: Optional[str] = None
    department: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    cpu_usage: Optional[float] = None
    memory_usage: Optional[float] = None
    disk_usage: Optional[float] = None
    uptime_seconds: Optional[int] = None

class DeviceResponse(BaseModel):
    id: int
    name: str
    device_type: str
    ip_address: Optional[str]
    mac_address: Optional[str]
    os: Optional[str]
    location: Optional[str]
    department: Optional[str]
    description: Optional[str]
    status: str
    cpu_usage: Optional[float]
    memory_usage: Optional[float]
    disk_usage: Optional[float]
    uptime_seconds: Optional[int]
    last_seen: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True


# Service
class ServiceCreate(BaseModel):
    name: str
    service_type: str
    url: Optional[str] = None
    port: Optional[int] = None
    host: Optional[str] = None
    description: Optional[str] = None
    check_interval_seconds: int = 300

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    service_type: Optional[str] = None
    url: Optional[str] = None
    port: Optional[int] = None
    host: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    response_time_ms: Optional[float] = None
    check_interval_seconds: Optional[int] = None

class ServiceResponse(BaseModel):
    id: int
    name: str
    service_type: str
    url: Optional[str]
    port: Optional[int]
    host: Optional[str]
    description: Optional[str]
    status: str
    response_time_ms: Optional[float]
    last_checked: Optional[datetime]
    check_interval_seconds: int
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True


# Alert
class AlertCreate(BaseModel):
    device_id: Optional[int] = None
    service_id: Optional[int] = None
    alert_type: str
    severity: str = "warning"
    title: str
    message: Optional[str] = None

class AlertUpdate(BaseModel):
    acknowledged: Optional[bool] = None
    resolved: Optional[bool] = None

class AlertResponse(BaseModel):
    id: int
    device_id: Optional[int]
    service_id: Optional[int]
    alert_type: str
    severity: str
    title: str
    message: Optional[str]
    acknowledged: bool
    resolved: bool
    created_at: datetime
    resolved_at: Optional[datetime]
    device_name: Optional[str] = None
    service_name: Optional[str] = None
    class Config:
        from_attributes = True


# StatusCheck
class StatusCheckCreate(BaseModel):
    device_id: Optional[int] = None
    check_type: str
    value: Optional[float] = None
    status: str = "ok"
    message: Optional[str] = None

class StatusCheckResponse(BaseModel):
    id: int
    device_id: Optional[int]
    check_type: str
    value: Optional[float]
    status: str
    message: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True


# Dashboard
class DashboardStats(BaseModel):
    total_devices: int
    online_devices: int
    offline_devices: int
    warning_devices: int
    total_services: int
    online_services: int
    offline_services: int
    active_alerts: int
    critical_alerts: int
    devices_by_type: dict
    services_by_type: dict
    recent_alerts: list[AlertResponse]

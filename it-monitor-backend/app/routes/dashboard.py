from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models import Device, Service, Alert, User
from app.schemas import DashboardStats, AlertResponse
from app.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/", response_model=DashboardStats)
async def get_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Device stats
    total_devices = (await db.execute(select(func.count(Device.id)))).scalar() or 0
    online_devices = (await db.execute(select(func.count(Device.id)).where(Device.status == "online"))).scalar() or 0
    offline_devices = (await db.execute(select(func.count(Device.id)).where(Device.status == "offline"))).scalar() or 0
    warning_devices = (await db.execute(select(func.count(Device.id)).where(Device.status == "warning"))).scalar() or 0

    # Service stats
    total_services = (await db.execute(select(func.count(Service.id)))).scalar() or 0
    online_services = (await db.execute(select(func.count(Service.id)).where(Service.status == "online"))).scalar() or 0
    offline_services = (await db.execute(select(func.count(Service.id)).where(Service.status == "offline"))).scalar() or 0

    # Alert stats
    active_alerts = (await db.execute(
        select(func.count(Alert.id)).where(Alert.resolved == False)
    )).scalar() or 0
    critical_alerts = (await db.execute(
        select(func.count(Alert.id)).where(Alert.resolved == False, Alert.severity == "critical")
    )).scalar() or 0

    # Devices by type
    device_type_rows = (await db.execute(
        select(Device.device_type, func.count(Device.id)).group_by(Device.device_type)
    )).all()
    devices_by_type = {row[0]: row[1] for row in device_type_rows}

    # Services by type
    service_type_rows = (await db.execute(
        select(Service.service_type, func.count(Service.id)).group_by(Service.service_type)
    )).all()
    services_by_type = {row[0]: row[1] for row in service_type_rows}

    # Recent alerts
    recent_result = await db.execute(
        select(Alert)
        .options(selectinload(Alert.device), selectinload(Alert.service))
        .where(Alert.resolved == False)
        .order_by(Alert.created_at.desc())
        .limit(10)
    )
    recent_alerts_raw = recent_result.scalars().all()
    recent_alerts = []
    for a in recent_alerts_raw:
        recent_alerts.append(AlertResponse(
            id=a.id,
            device_id=a.device_id,
            service_id=a.service_id,
            alert_type=a.alert_type,
            severity=a.severity,
            title=a.title,
            message=a.message,
            acknowledged=a.acknowledged,
            resolved=a.resolved,
            created_at=a.created_at,
            resolved_at=a.resolved_at,
            device_name=a.device.name if a.device else None,
            service_name=a.service.name if a.service else None,
        ))

    return DashboardStats(
        total_devices=total_devices,
        online_devices=online_devices,
        offline_devices=offline_devices,
        warning_devices=warning_devices,
        total_services=total_services,
        online_services=online_services,
        offline_services=offline_services,
        active_alerts=active_alerts,
        critical_alerts=critical_alerts,
        devices_by_type=devices_by_type,
        services_by_type=services_by_type,
        recent_alerts=recent_alerts,
    )

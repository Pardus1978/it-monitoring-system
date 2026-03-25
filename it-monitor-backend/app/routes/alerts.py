from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models import Alert, Device, Service, User
from app.schemas import AlertCreate, AlertUpdate, AlertResponse
from app.auth import get_current_user

router = APIRouter(prefix="/alerts", tags=["alerts"])


def _alert_to_response(alert: Alert) -> dict:
    data = {
        "id": alert.id,
        "device_id": alert.device_id,
        "service_id": alert.service_id,
        "alert_type": alert.alert_type,
        "severity": alert.severity,
        "title": alert.title,
        "message": alert.message,
        "acknowledged": alert.acknowledged,
        "resolved": alert.resolved,
        "created_at": alert.created_at,
        "resolved_at": alert.resolved_at,
        "device_name": alert.device.name if alert.device else None,
        "service_name": alert.service.name if alert.service else None,
    }
    return data


@router.get("/", response_model=list[AlertResponse])
async def list_alerts(
    severity: str = None,
    resolved: bool = None,
    acknowledged: bool = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Alert).options(selectinload(Alert.device), selectinload(Alert.service))
    if severity:
        query = query.where(Alert.severity == severity)
    if resolved is not None:
        query = query.where(Alert.resolved == resolved)
    if acknowledged is not None:
        query = query.where(Alert.acknowledged == acknowledged)
    query = query.order_by(Alert.created_at.desc())
    result = await db.execute(query)
    alerts = result.scalars().all()
    return [_alert_to_response(a) for a in alerts]


@router.post("/", response_model=AlertResponse)
async def create_alert(
    alert: AlertCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_alert = Alert(**alert.model_dump())
    db.add(db_alert)
    await db.commit()
    await db.refresh(db_alert)
    # reload with relationships
    result = await db.execute(
        select(Alert).options(selectinload(Alert.device), selectinload(Alert.service)).where(Alert.id == db_alert.id)
    )
    return _alert_to_response(result.scalar_one())


@router.patch("/{alert_id}", response_model=AlertResponse)
async def update_alert(
    alert_id: int,
    update: AlertUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Alert).options(selectinload(Alert.device), selectinload(Alert.service)).where(Alert.id == alert_id)
    )
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Viðvörun fannst ekki")
    if update.acknowledged is not None:
        alert.acknowledged = update.acknowledged
    if update.resolved is not None:
        alert.resolved = update.resolved
        if update.resolved:
            alert.resolved_at = datetime.utcnow()
    await db.commit()
    await db.refresh(alert)
    return _alert_to_response(alert)


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Viðvörun fannst ekki")
    await db.delete(alert)
    await db.commit()
    return {"ok": True}

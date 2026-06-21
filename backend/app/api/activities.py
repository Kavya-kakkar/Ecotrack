from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import Activity, User
from app.db.schemas import ActivityCreate, ActivityResponse
from app.core.security import get_current_user
from app.services.carbon_calculator import calculate_carbon

router = APIRouter()

@router.post("/", response_model=ActivityResponse)
def log_activity(activity: ActivityCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    carbon_amount = calculate_carbon(activity.category, activity.activity_type, activity.value)
    
    new_activity = Activity(
        user_id=current_user.id,
        category=activity.category,
        activity_type=activity.activity_type,
        value=activity.value,
        unit=activity.unit,
        carbon_amount=carbon_amount,
        date=activity.date
    )
    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)
    return new_activity

@router.get("/", response_model=List[ActivityResponse])
def get_activities(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    activities = db.query(Activity).filter(Activity.user_id == current_user.id).order_by(Activity.date.desc()).offset(skip).limit(limit).all()
    return activities

@router.get("/export")
def export_activities(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from fastapi.responses import StreamingResponse
    import io
    import csv
    
    activities = db.query(Activity).filter(Activity.user_id == current_user.id).order_by(Activity.date.desc()).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Category", "Activity Type", "Value", "Unit", "Carbon Amount (kg CO2)"])
    
    for act in activities:
        writer.writerow([
            str(act.date),
            act.category,
            act.activity_type.replace('_', ' ').title(),
            act.value,
            act.unit,
            round(act.carbon_amount, 3)
        ])
        
    output.seek(0)
    response = StreamingResponse(io.StringIO(output.getvalue()), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=carbon_activities.csv"
    return response

@router.delete("/{activity_id}")
def delete_activity(activity_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    import uuid
    try:
        act_uuid = uuid.UUID(activity_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid activity ID format")
        
    activity = db.query(Activity).filter(Activity.id == act_uuid, Activity.user_id == current_user.id).first()
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    db.delete(activity)
    db.commit()
    return {"status": "success", "message": "Activity deleted successfully"}

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import User
from app.core.security import get_current_user
from app.services.personalization import get_dashboard_summary, generate_suggestions
from app.db.schemas import GoalCreate

router = APIRouter()

@router.get("/summary")
def dashboard_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    summary = get_dashboard_summary(db, current_user.id)
    return summary

@router.get("/suggestions")
def dashboard_suggestions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    suggestions = generate_suggestions(db, current_user.id)
    return {"suggestions": suggestions}

@router.post("/goal")
def set_goal(goal_data: GoalCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.db.models import Goal
    
    # Check if there is an active goal
    active_goal = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.is_active == True).first()
    if active_goal:
        active_goal.target_carbon_per_day = goal_data.target_carbon_per_day
        active_goal.start_date = goal_data.start_date
        active_goal.end_date = goal_data.end_date
        db.commit()
        db.refresh(active_goal)
        return active_goal
    else:
        new_goal = Goal(
            user_id=current_user.id,
            target_carbon_per_day=goal_data.target_carbon_per_day,
            start_date=goal_data.start_date,
            end_date=goal_data.end_date,
            is_active=True
        )
        db.add(new_goal)
        db.commit()
        db.refresh(new_goal)
        return new_goal

@router.get("/leaderboard")
def get_leaderboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.db.models import User, Activity
    from sqlalchemy import func
    from datetime import datetime, timedelta
    
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    # Query all users and sum their carbon emissions in the last 30 days
    rankings = db.query(
        User.username,
        func.coalesce(func.sum(Activity.carbon_amount), 0.0).label("total_co2")
    ).outerjoin(
        Activity, (Activity.user_id == User.id) & (Activity.date >= thirty_days_ago)
    ).group_by(User.id, User.username).order_by("total_co2").limit(10).all()
    
    leaderboard = [
        {"username": row[0], "total_co2": float(row[1])}
        for row in rankings
    ]
    return leaderboard

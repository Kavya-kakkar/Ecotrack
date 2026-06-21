from typing import List, Dict
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.models import Activity, Goal
from datetime import datetime, timedelta

def get_dashboard_summary(db: Session, user_id: str):
    # Calculate past 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    # Total CO2
    total_co2 = db.query(func.sum(Activity.carbon_amount)).filter(
        Activity.user_id == user_id, Activity.date >= thirty_days_ago
    ).scalar() or 0.0

    # Breakdown by category
    breakdown = db.query(Activity.category, func.sum(Activity.carbon_amount)).filter(
        Activity.user_id == user_id, Activity.date >= thirty_days_ago
    ).group_by(Activity.category).all()
    
    breakdown_dict = {row[0]: row[1] for row in breakdown}

    # Weekly trend
    activities = db.query(Activity.date, Activity.carbon_amount).filter(
        Activity.user_id == user_id, Activity.date >= thirty_days_ago
    ).all()

    # group by week (Monday of that week) in Python to be database-agnostic
    from collections import defaultdict
    weekly_data = defaultdict(float)
    for act_date, amount in activities:
        d = act_date.date() if isinstance(act_date, datetime) else act_date
        monday = d - timedelta(days=d.weekday())
        weekly_data[monday] += amount or 0.0

    trend_data = [{"week": str(week), "amount": amount} for week, amount in sorted(weekly_data.items())]

    # Calculate today's emissions
    today = datetime.utcnow().date()
    today_co2 = db.query(func.sum(Activity.carbon_amount)).filter(
        Activity.user_id == user_id, Activity.date == today
    ).scalar() or 0.0

    # Get active daily goal
    active_goal = db.query(Goal).filter(
        Goal.user_id == user_id, Goal.is_active == True
    ).first()
    
    daily_goal = active_goal.target_carbon_per_day if active_goal else 15.0

    return {
        "total_co2_30d": total_co2,
        "category_breakdown": breakdown_dict,
        "weekly_trend": trend_data,
        "today_co2": today_co2,
        "daily_goal": daily_goal
    }

def generate_suggestions(db: Session, user_id: str) -> List[str]:
    summary = get_dashboard_summary(db, user_id)
    total_co2 = summary['total_co2_30d']
    breakdown = summary['category_breakdown']
    
    suggestions = []
    
    if total_co2 == 0:
        return ["Start logging your activities to get personalized suggestions!"]

    # Rule 1: Transport
    transport_co2 = breakdown.get('transport', 0)
    if transport_co2 > (0.4 * total_co2):
        suggestions.append("Your transport emissions are high. Consider carpooling, biking, or taking public transit to save significant CO2.")
    
    # Rule 2: Food
    food_co2 = breakdown.get('food', 0)
    if food_co2 > (0.3 * total_co2):
        suggestions.append("Food is a major part of your footprint. Swapping a few meat-heavy meals for vegetarian options can reduce this noticeably.")
    
    # Rule 3: Electricity
    electricity_co2 = breakdown.get('electricity', 0)
    if electricity_co2 > 50: # Arbitrary threshold for 30 days
        suggestions.append("You have high electricity usage. Make sure to turn off unused appliances and consider energy-efficient bulbs.")
        
    if not suggestions:
        suggestions.append("You're doing great! Keep tracking your footprint and look for small optimizations in your daily routine.")
        
    return suggestions

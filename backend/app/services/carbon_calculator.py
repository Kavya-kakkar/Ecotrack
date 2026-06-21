# Emission factors map (approximate kg CO2 per unit)
EMISSION_FACTORS = {
    'transport': {
        'car_petrol': 0.192, # per km
        'car_ev': 0.053, # per km
        'bus': 0.105, # per km
        'flight_short': 0.255, # per km
        'train': 0.041, # per km
    },
    'food': {
        'meal_high_meat': 3.3, # per meal
        'meal_medium_meat': 1.9, # per meal
        'meal_vegetarian': 1.2, # per meal
        'meal_vegan': 0.7, # per meal
    },
    'electricity': {
        'grid': 0.4, # per kWh
        'renewable': 0.0, # per kWh
    },
    'shopping': {
        'clothing': 15.0, # per item
        'electronics': 50.0, # per item
    }
}

def calculate_carbon(category: str, activity_type: str, value: float) -> float:
    """
    Calculates carbon emissions based on category, type and amount (value).
    """
    category_factors = EMISSION_FACTORS.get(category, {})
    factor = category_factors.get(activity_type, 0.0)
    return value * factor

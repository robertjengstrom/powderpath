import { WeatherForecast, SnowConditions, DriveConditions, TripRecommendation } from '@/types';

export function getNextSaturday(): Date {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() + daysUntilSaturday);
  return saturday;
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function formatDistance(miles: number): string {
  return `${miles.toFixed(1)} mi`;
}

export function generateTripRecommendation(
  skiWeather: WeatherForecast[],
  snow: SnowConditions,
  drive: DriveConditions,
  travelWeather?: WeatherForecast | null
): TripRecommendation {
  const gearRecommendations: string[] = [];
  const warnings: string[] = [];
  const tips: string[] = [];

  // Check travel day weather conditions (for drive)
  if (travelWeather) {
    // Check for snow during travel
    if (travelWeather.base.condition === 'snow' || travelWeather.base.condition === 'heavy-snow') {
      warnings.push('Snow expected during your drive - allow extra travel time');
    }

    // Check for poor visibility during travel
    if (travelWeather.visibility === 'poor') {
      warnings.push('Poor visibility expected during your drive');
    }

    // Check precipitation chance during travel
    if (travelWeather.base.precipChance > 50) {
      tips.push(`${travelWeather.base.precipChance}% chance of precipitation during your drive`);
    }
  }

  // Check ski day weather conditions
  const firstSkiDay = skiWeather[0];
  if (firstSkiDay) {
    // Cold weather check
    if (firstSkiDay.summit.tempLow < 20 || firstSkiDay.base.tempLow < 20) {
      gearRecommendations.push('Heavy winter layers - temperatures below 20°F expected');
    }

    // Wind check
    if (firstSkiDay.summit.windSpeed > 20) {
      gearRecommendations.push('Wind protection gear - high winds at summit');
      if (firstSkiDay.summit.windSpeed > 35) {
        warnings.push('Possible lift holds due to high winds');
      }
    }

    // Powder conditions
    if (snow.snowfall24h > 6 || firstSkiDay.summit.condition === 'heavy-snow') {
      gearRecommendations.push('Powder skis or board - fresh snow conditions');
      tips.push('Hit the back bowls early for fresh tracks');
    }

    // Clear weather
    if (firstSkiDay.summit.condition === 'clear') {
      gearRecommendations.push('Sunscreen and goggles - bright conditions expected');
    }

    // Visibility concerns on ski days
    if (firstSkiDay.visibility === 'poor') {
      warnings.push('Limited visibility expected on ski day - stick to groomed runs');
    }
  }

  // Check driving conditions
  if (drive.chainLaw) {
    warnings.push('Chain law in effect - ensure proper tires/chains');
    gearRecommendations.push('Tire chains or AWD/4WD required');
  }

  if (drive.incidents.some(i => i.severity === 'high')) {
    warnings.push('Significant road incidents reported on route');
  }

  if (drive.routeStatus === 'hazardous') {
    warnings.push('Hazardous driving conditions - drive carefully');
  }

  // Generate overall rating based on both travel and ski conditions
  let overallRating: 'green' | 'yellow' | 'orange' | 'red' = 'green';
  let ratingLabel = 'Send it!';
  let ratingSummary = 'Great conditions for your trip.';

  const hasHighSeverityIncident = drive.incidents.some(i => i.severity === 'high');
  const hasSkiDayPoorVisibility = firstSkiDay?.visibility === 'poor';
  const hasExtremeWind = firstSkiDay && firstSkiDay.summit.windSpeed > 45;
  const hasRoadClosure = drive.incidents.some(i => i.type === 'closure');
  const hasTravelSnow = travelWeather?.base.condition === 'snow' || travelWeather?.base.condition === 'heavy-snow';
  const hasTravelHeavySnow = travelWeather?.base.condition === 'heavy-snow';

  if (hasRoadClosure) {
    overallRating = 'red';
    ratingLabel = 'Consider rescheduling';
    ratingSummary = 'Road closures may prevent access to the resort.';
  } else if (hasExtremeWind || drive.routeStatus === 'hazardous' || hasTravelHeavySnow) {
    overallRating = 'orange';
    ratingLabel = 'Check morning-of';
    ratingSummary = hasTravelHeavySnow
      ? 'Heavy snow expected during travel - monitor conditions closely.'
      : 'Conditions may change - verify before leaving.';
  } else if (drive.chainLaw || hasHighSeverityIncident || hasSkiDayPoorVisibility || hasTravelSnow) {
    overallRating = 'yellow';
    ratingLabel = 'Good with caution';
    ratingSummary = hasTravelSnow
      ? 'Snow during travel - be prepared and drive carefully.'
      : 'Minor concerns - be prepared and drive carefully.';
  } else if (snow.snowfall24h > 6) {
    overallRating = 'green';
    ratingLabel = 'Send it!';
    ratingSummary = `Fresh powder alert! ${snow.snowfall24h}" in the last 24 hours.`;
  }

  // Parking suggestion
  let parkingSuggestion = 'Arrive early on weekends for best parking options.';
  if (drive.duration > 120) {
    parkingSuggestion = 'With a longer drive, consider staying overnight near the resort.';
  }

  // Best departure time (consider travel weather)
  const baseDepartureHour = 6;
  let extraMinutes = Math.floor(drive.duration / 60) > 2 ? 30 : 0;
  // Add more buffer time if snow expected during travel
  if (hasTravelSnow) {
    extraMinutes += 30;
  }
  const departureHour = baseDepartureHour - Math.floor(extraMinutes / 60);
  const remainingMinutes = extraMinutes % 60;
  const bestDepartureTime = `${departureHour}:${remainingMinutes.toString().padStart(2, '0')} AM`;

  tips.push('Check CDOT for real-time road updates before leaving');
  tips.push('Keep your gas tank at least half full in mountain driving');

  return {
    overallRating,
    ratingLabel,
    ratingSummary,
    bestDepartureTime,
    gearRecommendations,
    warnings,
    tips,
    parkingSuggestion,
  };
}

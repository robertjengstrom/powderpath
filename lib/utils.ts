import { WeatherForecast, SnowConditions, DriveConditions, TripRecommendation, DepartureRecommendation } from '@/types';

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

export function calculateSkiDays(startDate: string, endDate: string): number {
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T00:00:00');
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
}

export function isMultiDayTrip(startDate: string, endDate: string): boolean {
  return startDate !== endDate;
}

export function getReturnDayOfWeek(endDate: string): string {
  const date = new Date(endDate + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

interface DepartureInfo {
  date: string;
  time: string;
  region: 'I-70 Corridor' | 'Front Range' | 'Southwest' | 'Central' | 'North';
}

function analyzeDepartureTime(
  departureInfo: DepartureInfo,
  travelWeather: WeatherForecast | null | undefined,
  drive: DriveConditions
): DepartureRecommendation {
  const { date, time, region } = departureInfo;
  const departureDate = new Date(date + 'T00:00:00');
  const dayOfWeek = departureDate.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
  const [hours, minutes] = time.split(':').map(Number);
  const departureHour = hours + minutes / 60;

  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const isFriday = dayOfWeek === 5;
  const isSunday = dayOfWeek === 0;

  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
  const userTimeFormatted = formatTime(time);

  // Check for snow during travel
  const hasTravelSnow = travelWeather?.base.condition === 'snow' || travelWeather?.base.condition === 'heavy-snow';

  // I-70 Corridor has the heaviest ski traffic
  const isI70Route = region === 'I-70 Corridor';

  // Traffic pattern analysis based on day and route
  let trafficAnalysis = '';
  let suggestedTime: string | undefined;
  let isGood = true;

  if (isI70Route) {
    // I-70 specific patterns
    if (isFriday) {
      // Friday afternoon traffic heading to mountains
      if (departureHour >= 14 && departureHour < 20) {
        isGood = false;
        suggestedTime = 'before 2:00 PM or after 8:00 PM';
        trafficAnalysis = 'Friday afternoon I-70 westbound traffic is typically heavy from 2-8 PM as weekend skiers head to the mountains';
      } else if (departureHour < 14) {
        trafficAnalysis = 'Good timing - you\'ll beat the Friday afternoon rush on I-70';
      } else {
        trafficAnalysis = 'Late Friday departure avoids peak traffic';
      }
    } else if (isSunday) {
      // Sunday afternoon traffic heading back
      if (departureHour >= 12 && departureHour < 18) {
        trafficAnalysis = `${dayName} afternoon I-70 eastbound is typically congested - but your drive to the mountains should be clear`;
      } else {
        trafficAnalysis = `${dayName} traffic on I-70 westbound is typically light`;
      }
    } else if (isWeekend) {
      // Saturday
      if (departureHour >= 6 && departureHour < 9) {
        isGood = false;
        suggestedTime = 'before 6:00 AM';
        trafficAnalysis = 'Saturday morning I-70 sees heavy ski traffic between 6-9 AM';
      } else if (departureHour < 6) {
        trafficAnalysis = 'Early departure beats Saturday ski traffic on I-70';
      } else {
        trafficAnalysis = 'Late Saturday departure avoids morning rush to the mountains';
      }
    } else {
      // Weekday
      if (departureHour >= 7 && departureHour < 9) {
        trafficAnalysis = `${dayName} morning has some commuter traffic but manageable for I-70`;
      } else {
        trafficAnalysis = `${dayName} traffic on I-70 is typically light`;
      }
    }
  } else if (region === 'Front Range') {
    // US-36/Boulder area (Eldora, Winter Park via Berthoud)
    if (isWeekend && departureHour >= 7 && departureHour < 10) {
      trafficAnalysis = `Weekend morning traffic to Front Range resorts is moderate`;
    } else {
      trafficAnalysis = `${dayName} traffic to Front Range resorts is typically manageable`;
    }
  } else {
    // Southwest, Central, North - longer drives, less traffic
    if (isFriday && departureHour >= 16) {
      trafficAnalysis = `${dayName} afternoon is fine for ${region} resorts - traffic is lighter than I-70 corridor`;
    } else {
      trafficAnalysis = `Traffic to ${region} resorts is typically light on ${dayName}s`;
    }
  }

  // Add weather considerations
  if (hasTravelSnow) {
    if (isGood) {
      trafficAnalysis += '. Snow expected during travel - allow extra time';
    } else {
      trafficAnalysis += '. Additionally, snow expected during travel';
    }
  }

  // Add drive duration context for very long drives
  if (drive.duration > 180 && departureHour >= 14) {
    if (isGood && !suggestedTime) {
      trafficAnalysis += `. With a ${Math.round(drive.duration / 60)}-hour drive, consider an earlier departure to arrive before dark`;
    }
  }

  return {
    isGood,
    userTime: userTimeFormatted,
    suggestedTime,
    reason: trafficAnalysis,
  };
}

export function generateTripRecommendation(
  skiWeather: WeatherForecast[],
  snow: SnowConditions,
  drive: DriveConditions,
  travelWeather?: WeatherForecast | null,
  departureInfo?: DepartureInfo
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

  // Analyze departure time based on user's chosen time
  let departureRecommendation: DepartureRecommendation;
  if (departureInfo) {
    departureRecommendation = analyzeDepartureTime(departureInfo, travelWeather, drive);
  } else {
    // Fallback if no departure info provided
    departureRecommendation = {
      isGood: true,
      userTime: 'Not specified',
      reason: 'Check CDOT for current traffic conditions',
    };
  }

  tips.push('Check CDOT for real-time road updates before leaving');
  tips.push('Keep your gas tank at least half full in mountain driving');

  return {
    overallRating,
    ratingLabel,
    ratingSummary,
    departureRecommendation,
    gearRecommendations,
    warnings,
    tips,
    parkingSuggestion,
  };
}

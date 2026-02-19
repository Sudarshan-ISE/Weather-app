// Weather API service using Open-Meteo (free, no API key required)
// Geocoding: https://geocoding-api.open-meteo.com
// Weather: https://api.open-meteo.com

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export interface WeatherData {
  name: string;
  country: string;
  lat: number;
  lon: number;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  weatherCode: number;
  description: string;
  icon: string;
  isDay: boolean;
  sunrise: string;
  sunset: string;
  time: string;
  timezone: string;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  humidity: number;
  weatherCode: number;
  description: string;
  icon: string;
  windSpeed: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  description: string;
  icon: string;
  windSpeedMax: number;
  humidity: number;
}

export interface ForecastData {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  cityName: string;
  country: string;
}

// WMO Weather interpretation codes to descriptions & icons
const weatherCodeMap: Record<number, { description: string; dayIcon: string; nightIcon: string }> = {
  0: { description: "Clear sky", dayIcon: "☀️", nightIcon: "🌙" },
  1: { description: "Mainly clear", dayIcon: "🌤️", nightIcon: "🌙" },
  2: { description: "Partly cloudy", dayIcon: "⛅", nightIcon: "☁️" },
  3: { description: "Overcast", dayIcon: "☁️", nightIcon: "☁️" },
  45: { description: "Foggy", dayIcon: "🌫️", nightIcon: "🌫️" },
  48: { description: "Depositing rime fog", dayIcon: "🌫️", nightIcon: "🌫️" },
  51: { description: "Light drizzle", dayIcon: "🌦️", nightIcon: "🌧️" },
  53: { description: "Moderate drizzle", dayIcon: "🌦️", nightIcon: "🌧️" },
  55: { description: "Dense drizzle", dayIcon: "🌧️", nightIcon: "🌧️" },
  61: { description: "Slight rain", dayIcon: "🌦️", nightIcon: "🌧️" },
  63: { description: "Moderate rain", dayIcon: "🌧️", nightIcon: "🌧️" },
  65: { description: "Heavy rain", dayIcon: "🌧️", nightIcon: "🌧️" },
  66: { description: "Light freezing rain", dayIcon: "🌨️", nightIcon: "🌨️" },
  67: { description: "Heavy freezing rain", dayIcon: "🌨️", nightIcon: "🌨️" },
  71: { description: "Slight snow", dayIcon: "🌨️", nightIcon: "🌨️" },
  73: { description: "Moderate snow", dayIcon: "❄️", nightIcon: "❄️" },
  75: { description: "Heavy snow", dayIcon: "❄️", nightIcon: "❄️" },
  77: { description: "Snow grains", dayIcon: "❄️", nightIcon: "❄️" },
  80: { description: "Slight rain showers", dayIcon: "🌦️", nightIcon: "🌧️" },
  81: { description: "Moderate rain showers", dayIcon: "🌧️", nightIcon: "🌧️" },
  82: { description: "Violent rain showers", dayIcon: "⛈️", nightIcon: "⛈️" },
  85: { description: "Slight snow showers", dayIcon: "🌨️", nightIcon: "🌨️" },
  86: { description: "Heavy snow showers", dayIcon: "❄️", nightIcon: "❄️" },
  95: { description: "Thunderstorm", dayIcon: "⛈️", nightIcon: "⛈️" },
  96: { description: "Thunderstorm with slight hail", dayIcon: "⛈️", nightIcon: "⛈️" },
  99: { description: "Thunderstorm with heavy hail", dayIcon: "⛈️", nightIcon: "⛈️" },
};

const getWeatherInfo = (code: number, isDay: boolean) => {
  const info = weatherCodeMap[code] || weatherCodeMap[3];
  return {
    description: info.description,
    icon: isDay ? info.dayIcon : info.nightIcon,
  };
};

/** Geocode city name to lat/lon */
const geocodeCity = async (city: string) => {
  const res = await fetch(`${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en`);
  if (!res.ok) throw new Error("Failed to search for city");
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error("City not found");
  return data.results[0] as {
    name: string;
    country: string;
    country_code: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
};

/** Fetch current weather by city name */
export const fetchCurrentWeather = async (
  city: string,
  units: "metric" | "imperial" = "metric"
): Promise<WeatherData> => {
  const location = await geocodeCity(city);
  const tempUnit = units === "metric" ? "celsius" : "fahrenheit";
  const windUnit = units === "metric" ? "ms" : "mph";

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure",
    daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset",
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
    timezone: location.timezone || "auto",
    forecast_days: "1",
  });

  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Failed to fetch weather data");
  const data = await res.json();

  const current = data.current;
  const daily = data.daily;
  const isDay = current.is_day === 1;
  const { description, icon } = getWeatherInfo(current.weather_code, isDay);

  return {
    name: location.name,
    country: location.country_code || location.country,
    lat: location.latitude,
    lon: location.longitude,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    tempMin: daily.temperature_2m_min[0],
    tempMax: daily.temperature_2m_max[0],
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    windDirection: current.wind_direction_10m,
    pressure: current.surface_pressure,
    visibility: 10, // Open-Meteo doesn't provide visibility in free tier
    weatherCode: current.weather_code,
    description,
    icon,
    isDay,
    sunrise: daily.sunrise[0],
    sunset: daily.sunset[0],
    time: current.time,
    timezone: data.timezone,
  };
};

/** Fetch forecast */
export const fetchForecast = async (
  city: string,
  units: "metric" | "imperial" = "metric"
): Promise<ForecastData> => {
  const location = await geocodeCity(city);
  const tempUnit = units === "metric" ? "celsius" : "fahrenheit";
  const windUnit = units === "metric" ? "ms" : "mph";

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    hourly: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
    daily: "temperature_2m_max,temperature_2m_min,weather_code,wind_speed_10m_max,relative_humidity_2m_mean",
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
    timezone: location.timezone || "auto",
    forecast_days: "7",
  });

  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Failed to fetch forecast data");
  const data = await res.json();

  // Parse hourly (next 24 hours)
  const now = new Date();
  const hourly: HourlyForecast[] = [];
  for (let i = 0; i < data.hourly.time.length && hourly.length < 24; i++) {
    const t = new Date(data.hourly.time[i]);
    if (t >= now) {
      const isDay = data.hourly.is_day[i] === 1;
      const { description, icon } = getWeatherInfo(data.hourly.weather_code[i], isDay);
      hourly.push({
        time: data.hourly.time[i],
        temperature: data.hourly.temperature_2m[i],
        humidity: data.hourly.relative_humidity_2m[i],
        weatherCode: data.hourly.weather_code[i],
        description,
        icon,
        windSpeed: data.hourly.wind_speed_10m[i],
        isDay,
      });
    }
  }

  // Parse daily
  const daily: DailyForecast[] = data.daily.time.map((time: string, i: number) => {
    const { description, icon } = getWeatherInfo(data.daily.weather_code[i], true);
    return {
      date: time,
      tempMax: data.daily.temperature_2m_max[i],
      tempMin: data.daily.temperature_2m_min[i],
      weatherCode: data.daily.weather_code[i],
      description,
      icon,
      windSpeedMax: data.daily.wind_speed_10m_max[i],
      humidity: data.daily.relative_humidity_2m_mean?.[i] ?? 0,
    };
  });

  return {
    hourly,
    daily,
    cityName: location.name,
    country: location.country_code || location.country,
  };
};

/** Get background gradient class based on weather code */
export const getWeatherGradient = (weatherCode: number, isDay: boolean): string => {
  if (!isDay) return "gradient-night";
  if (weatherCode >= 95) return "gradient-rain"; // thunderstorm
  if (weatherCode >= 51 && weatherCode <= 86) return "gradient-rain"; // rain/snow
  if (weatherCode >= 45 && weatherCode <= 48) return "gradient-rain"; // fog
  return "gradient-sky";
};

/** Get wind direction from degrees */
export const getWindDirection = (deg: number): string => {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
};

/** Format time string (e.g. "2024-01-15T06:30") to readable */
export const formatTimeStr = (isoStr: string): string => {
  const date = new Date(isoStr);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

/** Format hour from ISO string */
export const formatHour = (isoStr: string): string => {
  const date = new Date(isoStr);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    hour12: true,
  });
};

/** Format day name */
export const formatDay = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
  });
};

/** Format full date */
export const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

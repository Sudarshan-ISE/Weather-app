import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudSun, Thermometer, History, X } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import CurrentWeather from "@/components/CurrentWeather";
import Forecast from "@/components/Forecast";
import WeatherHistory from "@/components/WeatherHistory";
import Loader from "@/components/Loader";
import {
  fetchCurrentWeather,
  fetchForecast,
  getWeatherGradient,
  type WeatherData,
  type ForecastData,
} from "@/services/weatherService";

type Tab = "current" | "forecast" | "history";

const Index = () => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [activeTab, setActiveTab] = useState<Tab>("current");
  const [lastCity, setLastCity] = useState("");

  const handleSearch = useCallback(
    async (city: string) => {
      setIsLoading(true);
      setError(null);
      setLastCity(city);

      try {
        const [weather, forecast] = await Promise.all([
          fetchCurrentWeather(city, units),
          fetchForecast(city, units),
        ]);
        setWeatherData(weather);
        setForecastData(forecast);
        setActiveTab("current");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setWeatherData(null);
        setForecastData(null);
      } finally {
        setIsLoading(false);
      }
    },
    [units]
  );

  const toggleUnits = useCallback(async () => {
    const newUnits = units === "metric" ? "imperial" : "metric";
    setUnits(newUnits);
    if (lastCity) {
      setIsLoading(true);
      try {
        const [weather, forecast] = await Promise.all([
          fetchCurrentWeather(lastCity, newUnits),
          fetchForecast(lastCity, newUnits),
        ]);
        setWeatherData(weather);
        setForecastData(forecast);
      } catch {
        // keep existing data
      } finally {
        setIsLoading(false);
      }
    }
  }, [units, lastCity]);

  // Determine background gradient
  let bgClass = "gradient-night";
  if (weatherData) {
    bgClass = getWeatherGradient(weatherData.weatherCode, weatherData.isDay);
  }

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "current", label: "Current", icon: CloudSun },
    { id: "forecast", label: "Forecast", icon: Thermometer },
    { id: "history", label: "History", icon: History },
  ];

  return (
    <div className={`min-h-screen ${bgClass} transition-all duration-1000 ease-in-out`}>
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <CloudSun className="w-7 h-7 text-primary" />
            <h1 className="text-xl font-bold text-foreground">WeatherNow</h1>
          </div>
          <button
            onClick={toggleUnits}
            className="glass rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary/50 transition-colors"
          >
            {units === "metric" ? "°C" : "°F"}
          </button>
        </motion.div>

        {/* Search */}
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass rounded-2xl p-4 flex items-center justify-between border border-destructive/30"
            >
              <p className="text-destructive text-sm font-medium">{error}</p>
              <button onClick={() => setError(null)}>
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {isLoading && <Loader />}

        {/* Content */}
        {!isLoading && weatherData && (
          <>
            {/* Tabs */}
            <div className="flex gap-1 glass rounded-2xl p-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === "current" && (
                  <CurrentWeather data={weatherData} units={units} />
                )}
                {activeTab === "forecast" && forecastData && (
                  <Forecast data={forecastData} units={units} />
                )}
                {activeTab === "history" && <WeatherHistory />}
              </motion.div>
            </AnimatePresence>
          </>
        )}

        {/* Empty State */}
        {!isLoading && !weatherData && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center py-20"
          >
            <CloudSun className="w-20 h-20 text-muted-foreground mx-auto mb-4 animate-float" />
            <p className="text-muted-foreground text-lg">
              Search a city to get started
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Index;

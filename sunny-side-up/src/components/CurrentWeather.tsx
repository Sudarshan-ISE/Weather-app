import { motion } from "framer-motion";
import {
  Droplets,
  Wind,
  Gauge,
  Thermometer,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
  Compass,
} from "lucide-react";
import type { WeatherData } from "@/services/weatherService";
import { getWindDirection, formatTimeStr, formatDate } from "@/services/weatherService";

interface CurrentWeatherProps {
  data: WeatherData;
  units: "metric" | "imperial";
}

const StatCard = ({
  icon: Icon,
  label,
  value,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="glass rounded-2xl p-4 flex flex-col gap-2"
  >
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icon className="w-4 h-4" />
      <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
    </div>
    <span className="text-lg font-semibold text-foreground">{value}</span>
  </motion.div>
);

const CurrentWeather = ({ data, units }: CurrentWeatherProps) => {
  const tempUnit = units === "metric" ? "°C" : "°F";
  const speedUnit = units === "metric" ? "m/s" : "mph";
  const dateStr = formatDate(data.time);
  const timeStr = new Date(data.time).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="space-y-6">
      {/* Main weather display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="glass rounded-3xl p-8 text-center relative overflow-hidden"
      >
        <div className="glass-highlight absolute inset-0 rounded-3xl pointer-events-none" />

        {/* Location & Time */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-foreground">
            {data.name}, {data.country}
          </h2>
          <p className="text-secondary text-sm mt-1">
            {dateStr} · {timeStr}
          </p>
          <p className="text-muted-foreground text-xs mt-0.5">
            {data.lat.toFixed(2)}°N, {data.lon.toFixed(2)}°E
          </p>
        </motion.div>

        {/* Temperature & Icon */}
        <div className="flex items-center justify-center gap-4 my-6">
          <motion.span
            className="text-7xl drop-shadow-2xl"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
          >
            {data.icon}
          </motion.span>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <span className="text-7xl font-extrabold text-foreground leading-none">
              {Math.round(data.temperature)}
            </span>
            <span className="text-3xl font-light text-muted-foreground">{tempUnit}</span>
          </motion.div>
        </div>

        {/* Condition */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xl font-medium text-foreground capitalize">
            {data.description}
          </p>
          <p className="text-secondary text-sm mt-1">
            Feels like {Math.round(data.feelsLike)}{tempUnit} ·{" "}
            <span className="inline-flex items-center gap-0.5">
              <ArrowUp className="w-3 h-3" />
              {Math.round(data.tempMax)}{tempUnit}
            </span>{" "}
            <span className="inline-flex items-center gap-0.5">
              <ArrowDown className="w-3 h-3" />
              {Math.round(data.tempMin)}{tempUnit}
            </span>
          </p>
        </motion.div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <StatCard icon={Droplets} label="Humidity" value={`${data.humidity}%`} delay={0.1} />
        <StatCard icon={Wind} label="Wind" value={`${data.windSpeed.toFixed(1)} ${speedUnit}`} delay={0.15} />
        <StatCard icon={Compass} label="Direction" value={getWindDirection(data.windDirection)} delay={0.2} />
        <StatCard icon={Gauge} label="Pressure" value={`${Math.round(data.pressure)} hPa`} delay={0.25} />
        <StatCard icon={Thermometer} label="Feels Like" value={`${Math.round(data.feelsLike)}${tempUnit}`} delay={0.3} />
        <StatCard icon={Sunrise} label="Sunrise" value={formatTimeStr(data.sunrise)} delay={0.35} />
        <StatCard icon={Sunset} label="Sunset" value={formatTimeStr(data.sunset)} delay={0.4} />
      </div>
    </div>
  );
};

export default CurrentWeather;

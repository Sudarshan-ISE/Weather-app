import { motion } from "framer-motion";
import { Droplets, Wind } from "lucide-react";
import type { ForecastData } from "@/services/weatherService";
import { formatHour, formatDay } from "@/services/weatherService";

interface ForecastProps {
  data: ForecastData;
  units: "metric" | "imperial";
}

const Forecast = ({ data, units }: ForecastProps) => {
  const tempUnit = units === "metric" ? "°C" : "°F";
  const speedUnit = units === "metric" ? "m/s" : "mph";

  const hourly = data.hourly.slice(0, 8);
  const daily = data.daily.slice(0, 7);

  return (
    <div className="space-y-6">
      {/* Hourly Forecast */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
          Hourly Forecast
        </h3>
        <div className="glass rounded-2xl p-4 overflow-x-auto">
          <div className="flex gap-4 min-w-max">
            {hourly.map((item, i) => (
              <motion.div
                key={item.time}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center gap-1 min-w-[70px]"
              >
                <span className="text-xs text-muted-foreground">
                  {i === 0 ? "Now" : formatHour(item.time)}
                </span>
                <span className="text-2xl">{item.icon}</span>
                <span className="text-sm font-semibold text-foreground">
                  {Math.round(item.temperature)}{tempUnit}
                </span>
                <div className="flex items-center gap-0.5 text-muted-foreground">
                  <Droplets className="w-3 h-3" />
                  <span className="text-[10px]">{item.humidity}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 7-Day Forecast */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
          7-Day Forecast
        </h3>
        <div className="glass rounded-2xl divide-y divide-border">
          {daily.map((item, i) => (
            <motion.div
              key={item.date}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="flex items-center justify-between px-5 py-3"
            >
              <span className="text-sm font-medium text-foreground w-12">
                {i === 0 ? "Today" : formatDay(item.date)}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xl">{item.icon}</span>
                <span className="text-xs text-muted-foreground capitalize w-24 hidden sm:block">
                  {item.description}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Wind className="w-3 h-3" />
                  <span className="text-xs">{item.windSpeedMax.toFixed(1)} {speedUnit}</span>
                </div>
                <div className="flex gap-2 text-sm">
                  <span className="font-semibold text-foreground">
                    {Math.round(item.tempMax)}°
                  </span>
                  <span className="text-muted-foreground">
                    {Math.round(item.tempMin)}°
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Forecast;

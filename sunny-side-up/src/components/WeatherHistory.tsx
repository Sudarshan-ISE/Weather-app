import { motion } from "framer-motion";
import { CalendarIcon, AlertCircle } from "lucide-react";

const WeatherHistory = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl p-6 text-center"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center">
          <CalendarIcon className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Weather History</h3>
        <div className="flex items-start gap-2 max-w-md">
          <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground text-left">
            Weather history requires a paid OpenWeatherMap API plan (History API or One Call 3.0). 
            The free tier only supports current weather and 5-day forecasts. 
            Upgrade your plan at{" "}
            <a
              href="https://openweathermap.org/price"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              openweathermap.org/price
            </a>{" "}
            to unlock this feature.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default WeatherHistory;

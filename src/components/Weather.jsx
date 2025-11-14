import React, { useEffect, useRef, useState } from 'react';
import './Weather.css';
import search_icon from '../assets/search.png';
import cloudy_icon from '../assets/cloudy.png';
import rain_icon from '../assets/rain.png';
import snow_icon from '../assets/snow.png';
import sun_icon from '../assets/sun.png';
import wind_icon from '../assets/wind.png';
import humidity_icon from '../assets/humidity.png';

const iconMap = {
  '01': sun_icon,    // clear
  '02': cloudy_icon, // few clouds
  '03': cloudy_icon, // scattered clouds
  '04': cloudy_icon, // overcast/broken
  '09': rain_icon,   // shower rain
  '10': rain_icon,   // rain
  '11': wind_icon,   // thunderstorm (placeholder)
  '13': snow_icon,   // snow
  '50': wind_icon,   // mist (placeholder)
};

const Weather = () => {
  const inputRef = useRef(null);

  
  const [weatherData, setWeatherData] = useState({
    humidity: null,
    windSpeed: null,
    temperature: null,
    location: '',
    icon: sun_icon,
  });
  const [forecast, setForecast] = useState([]); 
  
    const toFahrenheit = (c) =>
    c == null ? null : Math.round(c * 9 / 5 + 32);
    
  const [error, setError] = useState('');

  const search = async (city) => {
    if (!city) {
      alert('Enter City Name');
      return;
    }

    setError('');
    try {
      const apiKey = import.meta.env.VITE_APP_ID;           
      const base = 'https://api.openweathermap.org/data/2.5'; 

      // Current weather
      const res = await fetch(
        `${base}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
      );
      if (!res.ok) {
        const msg = await res.json().catch(() => ({}));
        throw new Error(msg.message || `HTTP ${res.status}`);
      }
      const data = await res.json();

      const owIcon = data?.weather?.[0]?.icon || '01d'; 
      const prefix = owIcon.slice(0, 2);              
      const icon = iconMap[prefix] || sun_icon;

      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temperature: Math.floor(data.main.temp),
        location: data.name,
        icon,
      });

      // 5-day forecast 
      const fRes = await fetch(
        `${base}/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
      );
      if (!fRes.ok) {
        const msg = await fRes.json().catch(() => ({}));
        throw new Error(msg.message || `HTTP ${fRes.status}`);
      }
      const fData = await fRes.json();

      
      const daily = fData.list.filter((item) => item.dt_txt.includes('12:00:00')).slice(0, 5);
      setForecast(daily);
    } catch (err) {
      console.error(err);
      setError('Could not load weather. Check spelling and try again.');
    
      setForecast([]);
    }
  };

  useEffect(() => {
    search('Vancouver');
  }, []);

  return (
    <div className="weather">
      <div className="search-bar">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search"
          onKeyDown={(e) => e.key === 'Enter' && search(e.currentTarget.value)}
        />
        <img
          className="search-icon"
          src={search_icon}
          alt="Search"
          onClick={() => search(inputRef.current?.value || '')}
          role="button"
        />
      </div>

      {error && <p className="error">{error}</p>}

     
      <img className="weather-icon" src={weatherData.icon} alt="Weather" />
      <p className="temperature">
  {weatherData.temperature !== null ? (
    <>
      {weatherData.temperature}°C&nbsp;/&nbsp;
      {toFahrenheit(weatherData.temperature)}°F
    </>
  ) : (
    '--'
  )}
</p>

      <p className="location">{weatherData.location || '—'}</p>

     

      <div className="weather-data">
  {/* humidity + wind  */}
  <div className="metrics-row">
    <div className="col">
      <img src={humidity_icon} alt="Humidity icon" />
      <div>
        <p>{weatherData.humidity} %</p>
        <span>Humidity</span>
      </div>
    </div>

    <div className="col">
      <img src={wind_icon} alt="Wind icon" />
      <div>
        <p>{weatherData.windSpeed} Km/h</p>
        <span>Wind Speed</span>
      </div>
    </div>
  </div>

  {/* 5 day forecast */}
  {forecast.length > 0 && (
    <div className="forecast">
      {forecast.map((day, i) => {
        const code = day.weather?.[0]?.icon || '01d';
        const pref = code.slice(0, 2);
        const icon = iconMap[pref] || sun_icon;
        const date = new Date(day.dt_txt);
        const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });

        return (
          <div key={i} className="forecast-day">
            <p className="forecast-day-name">{weekday}</p>
            <img src={icon} alt={day.weather?.[0]?.main || 'Weather'} />
            <p className="forecast-temp">{Math.round(day.main?.temp ?? 0)}°C</p>
          </div>
        );
      })}
    </div>
  )}
</div>

    </div>
  );
};

export default Weather;

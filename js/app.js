'use strict';

// ===== CONFIGURATION =====
const API_KEY = 'ce1aa4dab9c1afc5da4594938eab9313' ;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ===== DOM ELEMENTS =====
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const locationBtn = document.getElementById('location-btn');
const unitToggle = document.getElementById('unit-toggle');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const currentWeatherEl = document.getElementById('current-weather');
const forecastEl = document.getElementById('forecast');

// Current weather elements
const cityNameEl = document.getElementById('city-name');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const currentUnitEl = document.getElementById('current-unit');
const weatherIconEl = document.getElementById('weather-icon');
const weatherDescEl = document.getElementById('weather-desc');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');

unitToggle.textContent = '°C / °F';

// Forecast elements
const forecastContainer = document.getElementById('forecast-container');

// ===== STATE =====
let currentUnit = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit
let currentWeatherData = null; // store raw data for unit conversion

// ===== UTILITY FUNCTIONS =====
function showLoading() {
  loadingEl.hidden = false;
  errorEl.hidden = true;
  currentWeatherEl.hidden = true;
  forecastEl.hidden = true;
}

function hideLoading() {
  loadingEl.hidden = true;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  currentWeatherEl.hidden = true;
  forecastEl.hidden = true;
}

function hideError() {
  errorEl.hidden = true;
}

// ===== WEATHER BACKGROUND =====
function setWeatherBackground(weatherMain) {
  // Remove all weather classes
  document.body.className = '';

  // Map weather condition to background class
  const weatherMap = {
    'Clear': 'weather-clear',
    'Clouds': 'weather-clouds',
    'Rain': 'weather-rain',
    'Drizzle': 'weather-rain',
    'Thunderstorm': 'weather-thunderstorm',
    'Snow': 'weather-snow',
    'Mist': 'weather-mist',
    'Fog': 'weather-mist',
    'Haze': 'weather-mist'
  };

  const bgClass = weatherMap[weatherMain] || '';
  if (bgClass) {
    document.body.classList.add(bgClass);
  }
}

// ===== FORMAT DATE =====
function formatDate(timestamp) {
  const date = new Date(timestamp * 1000); // Convert seconds to milliseconds
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatDay(timestamp) {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

// ===== API CALLS =====
async function fetchWeatherByCity(city) {
  showLoading();
  hideError();

  try {
    // Fetch current weather
    const currentResponse = await fetch(
      `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${currentUnit}`
    );

    if (!currentResponse.ok) {
      if (currentResponse.status === 404) {
        throw new Error('City not found. Please check the spelling and try again.');
      } else {
        throw new Error('Failed to fetch weather data. Please try again later.');
      }
    }

    const currentData = await currentResponse.json();
    currentWeatherData = currentData;

    // Fetch 5-day forecast using coordinates from current weather
    const { lat, lon } = currentData.coord;
    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
    );

    if (!forecastResponse.ok) {
      throw new Error('Failed to fetch forecast data.');
    }

    const forecastData = await forecastResponse.json();

    // Render everything
    renderCurrentWeather(currentData);
    renderForecast(forecastData);
    setWeatherBackground(currentData.weather[0].main);

    currentWeatherEl.hidden = false;
    forecastEl.hidden = false;

    // Save last searched city
    localStorage.setItem('last-city', city);

  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

async function fetchWeatherByCoords(lat, lon) {
  showLoading();
  hideError();

  try {
    const currentResponse = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
    );

    if (!currentResponse.ok) {
      throw new Error('Failed to fetch weather for your location.');
    }

    const currentData = await currentResponse.json();
    currentWeatherData = currentData;

    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
    );

    const forecastData = await forecastResponse.json();

    renderCurrentWeather(currentData);
    renderForecast(forecastData);
    setWeatherBackground(currentData.weather[0].main);

    currentWeatherEl.hidden = false;
    forecastEl.hidden = false;

  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

// ===== RENDER FUNCTIONS =====
function renderCurrentWeather(data) {
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  currentDateEl.textContent = formatDate(data.dt);
  currentTempEl.textContent = Math.round(data.main.temp);
  currentUnitEl.textContent = currentUnit === 'metric' ? '°C' : '°F';
  weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIconEl.alt = data.weather[0].description;
  weatherDescEl.textContent = data.weather[0].description;
  feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}${currentUnit === 'metric' ? '°C' : '°F'}`;
  humidityEl.textContent = `${data.main.humidity}%`;
  windSpeedEl.textContent = currentUnit === 'metric' 
    ? `${data.wind.speed} m/s` 
    : `${data.wind.speed} mph`;
}

function renderForecast(data) {
  // Clear previous forecast
  forecastContainer.innerHTML = '';

  // Group forecasts by day and pick the one closest to noon
  const dailyForecasts = {};
  
  data.list.forEach(function(item) {
    const date = new Date(item.dt * 1000);
    const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    
    // If we don't have this day yet, or this item is closer to noon (12:00)
    if (!dailyForecasts[day]) {
      dailyForecasts[day] = item;
    } else {
      const existingHour = new Date(dailyForecasts[day].dt * 1000).getHours();
      const currentHour = date.getHours();
      // Keep the one closer to 12
      if (Math.abs(currentHour - 12) < Math.abs(existingHour - 12)) {
        dailyForecasts[day] = item;
      }
    }
  });

  // Convert to array and take first 5 days
  const forecastDays = Object.values(dailyForecasts).slice(0, 5);

  // Create forecast cards
  forecastDays.forEach(function(day) {
    const card = document.createElement('div');
    card.className = 'forecast-card';
    
    card.innerHTML = `
      <p class="forecast-card__day">${formatDay(day.dt)}</p>
      <img 
        class="forecast-card__icon" 
        src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" 
        alt="${day.weather[0].description}"
      />
      <p class="forecast-card__temp">${Math.round(day.main.temp)}°</p>
    `;
    
    forecastContainer.appendChild(card);
  });
}

// ===== EVENT LISTENERS =====
searchForm.addEventListener('submit', function(event) {
  event.preventDefault();
  const city = searchInput.value.trim();
  if (city === '') return;
   hideError();
  fetchWeatherByCity(city);
  searchInput.blur(); // hide keyboard on mobile
});

searchInput.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    searchInput.value = '';
    searchInput.blur();
  }
});

locationBtn.addEventListener('click', function() {
  // Check if browser supports geolocation
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser.');
    return;
  }

  showLoading();
  hideError();

  navigator.geolocation.getCurrentPosition(
    // Success callback
    function(position) {
      const { latitude, longitude } = position.coords;
      fetchWeatherByCoords(latitude, longitude);
    },
    // Error callback
    function(error) {
      hideLoading();
      switch(error.code) {
        case error.PERMISSION_DENIED:
          showError('Location access denied. Please enable it in your browser settings.');
          break;
        case error.POSITION_UNAVAILABLE:
          showError('Location information is unavailable. Please search for a city instead.');
          break;
        case error.TIMEOUT:
          showError('Location request timed out. Please try again.');
          break;
        default:
          showError('An unknown error occurred while getting your location.');
      }
    },
    // Options
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000   // accept a cached position up to 5 minutes old
    }
  );
});

unitToggle.addEventListener('click', function() {
  // Toggle unit
  currentUnit = currentUnit === 'metric' ? 'imperial' : 'metric';
  
  // Update button text
  unitToggle.textContent = currentUnit === 'metric' ? '°C / °F' : '°F / °C';
  
  // Re-fetch with new unit if we have data
  if (currentWeatherData) {
    const city = currentWeatherData.name;
    fetchWeatherByCity(city);
  }
});



// ===== LOAD LAST SEARCHED CITY ON STARTUP =====
(function initialize() {
  const lastCity = localStorage.getItem('last-city');
  if (lastCity) {
    // Populate the input field
    searchInput.value = lastCity;
    // Fetch weather for that city
    fetchWeatherByCity(lastCity);
  }
})();
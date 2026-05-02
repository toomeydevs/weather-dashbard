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

// ===== EVENT LISTENERS =====
searchForm.addEventListener('submit', function(event) {
  event.preventDefault();
  const city = searchInput.value.trim();
  if (city === '') return;
  fetchWeatherByCity(city);
  searchInput.blur(); // hide keyboard on mobile
});
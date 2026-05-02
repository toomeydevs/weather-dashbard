'use strict';

// ===== CONFIGURATION =====
const API_KEY = "db71fb86e8432575d07fe4be1b49be5f" ;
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
async function fetchWeatherData(city) {
  // This will be a reusable function that calls both current and forecast endpoints
}
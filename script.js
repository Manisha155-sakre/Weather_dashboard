const apiKey = "8401f280795c26c96df9baacb8eb3d7f"; 
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

// 🔹 Manual city search
searchBtn.addEventListener("click", () => {
  const city = cityInput.value;
  if(city) {
    getWeatherByCity(city);
  } else {
    weatherResult.innerHTML = "<p>Please enter a city name!</p>";
  }
});

// 🔹 Location button click
locationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        let lat = position.coords.latitude;
        let lon = position.coords.longitude;
        getWeatherByCoords(lat, lon);
      },
      () => {
        weatherResult.innerHTML = "<p>⚠️ Location access denied. Try searching manually.</p>";
      }
    );
  } else {
    weatherResult.innerHTML = "<p>⚠️ Geolocation not supported in this browser.</p>";
  }
});

// 🔹 Fetch weather by city name
async function getWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  try {
    const response = await fetch(url);
    if(!response.ok) throw new Error("City not found");
    const data = await response.json();
    displayWeather(data);
    getForecast(city); // fetch forecast
  } catch(error) {
    weatherResult.innerHTML = `<p>${error.message}</p>`;
  }
}

// 🔹 Fetch weather by coordinates
async function getWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  try {
    const response = await fetch(url);
    if(!response.ok) throw new Error("Unable to fetch location weather");
    const data = await response.json();
    displayWeather(data);
    getForecastByCoords(lat, lon); // fetch forecast
  } catch(error) {
    weatherResult.innerHTML = `<p>${error.message}</p>`;
  }
}

// 🔹 Display current weather
function displayWeather(data) {
  weatherResult.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>🌡 Temp: ${data.main.temp} °C</p>
    <p>☁️ Condition: ${data.weather[0].description}</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
    <h3>5-Day Forecast:</h3>
    <div id="forecast" class="forecast"></div>
  `;
}

// 🔹 Fetch 5-day forecast by city name
async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    displayForecast(data);
  } catch (error) {
    document.getElementById("forecast").innerHTML = "<p>Unable to load forecast.</p>";
  }
}

// 🔹 Fetch 5-day forecast by coordinates
async function getForecastByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    displayForecast(data);
  } catch (error) {
    document.getElementById("forecast").innerHTML = "<p>Unable to load forecast.</p>";
  }
}

// 🔹 Display forecast with icons
function displayForecast(data) {
  const forecastDiv = document.getElementById("forecast");
  forecastDiv.innerHTML = "";

  // Pick one forecast per day (around 12:00)
  const daily = data.list.filter(f => f.dt_txt.includes("12:00:00"));

  daily.forEach(day => {
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;

    forecastDiv.innerHTML += `
      <div class="forecast-day">
        <h4>${dayName}</h4>
        <img src="${iconUrl}" alt="${day.weather[0].description}">
        <p>🌡 ${day.main.temp} °C</p>
        <p>☁️ ${day.weather[0].description}</p>
      </div>
    `;
  });
}


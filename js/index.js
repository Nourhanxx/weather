const apiKey = '6d056307ddad4b6184e95752251411';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById("search-toggle");
const suggestions = document.getElementById('suggestions');
const weatherCards = document.getElementById('weather-cards');
const errorMessage = document.getElementById('error-message');

let debounceTimer;


// ==============================
// DEFAULT CITY ON LOAD
// ==============================
fetch(`https://api.weatherapi.com/v1/ip.json?key=${apiKey}&q=auto:ip`)
    .then(res => res.json())
    .then(data => fetchWeather(data.city))
    .catch(() => fetchWeather("Cairo"));


// ==============================
// AUTOCOMPLETE + INSTANT WEATHER
// ==============================
cityInput.addEventListener('input', () => {
    const query = cityInput.value.trim();

    if (query.length > 1) {

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => fetchSuggestions(query), 300);

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => fetchWeather(query), 500);

    } else {
        suggestions.style.display = 'none';
    }
});


// ==============================
// CLICK OUTSIDE TO HIDE SUGGESTIONS
// ==============================
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
        suggestions.style.display = 'none';
    }
});


// ==============================
// FETCH SUGGESTIONS
// ==============================
async function fetchSuggestions(query) {
    try {
        const res = await fetch(`https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${query}`);
        const data = await res.json();
        displaySuggestions(data);
    } catch {
        suggestions.style.display = 'none';
    }
}


// ==============================
// DISPLAY AUTOCOMPLETE RESULTS
// ==============================
function displaySuggestions(data) {
    suggestions.innerHTML = '';
    if (!data || data.length === 0) {
        suggestions.style.display = 'none';
        return;
    }

    data.slice(0, 5).forEach(loc => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.textContent = `${loc.name}, ${loc.country}`;

        div.addEventListener('click', () => {
            cityInput.value = loc.name;
            suggestions.style.display = 'none';
            fetchWeather(loc.name);
        });

        suggestions.appendChild(div);
    });

    suggestions.style.display = 'block';
}


// ==============================
// FETCH WEATHER
// ==============================
async function fetchWeather(city) {
    try {
        const res = await fetch(
            `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=3`
        );

        if (!res.ok) throw new Error("City not found");

        const data = await res.json();
        errorMessage.textContent = "";
        displayWeather(data);

    } catch (err) {
        errorMessage.textContent = "Error: " + err.message;
        weatherCards.innerHTML = "";
    }
}

// ==============================
function displayWeather(data) {
    weatherCards.innerHTML = '';

    const cityName = data.location.name;
    const countryName = data.location.country;

    const days = data.forecast.forecastday;

    days.forEach((day, index) => {
        const date = new Date(day.date);
        const formattedDate = date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        });

        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <h3>${formattedDate}</h3>

            ${index === 0 
                ? `<div class="city-title">${cityName}, ${countryName}</div>`
                : ""}

            <img src="https:${day.day.condition.icon}" alt="weather icon">

            <div class="temp-big">${Math.round(day.day.avgtemp_c)}°C</div>

            <p>${day.day.condition.text}</p>
        `;

        weatherCards.appendChild(card);
    });
}


// ==============================
// SEARCH BUTTON
// ==============================
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city === "") return;
    fetchWeather(city);
});


/* PAGE NAVIGATION */
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

const titles = {
    home: "Welcome Home",
    world: "World Clock",
    alarm: "Alarm",
    timer: "Countdown Timer",
    stopwatch: "Stopwatch",
    calendar: "Mini Calendar",
    weather: "Weather Updates",
    motivation: "Daily Motivation"
};

navItems.forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.page;

        navItems.forEach(item => item.classList.remove("active"));
        pages.forEach(page => page.classList.remove("active"));

        button.classList.add("active");
        document.getElementById(target).classList.add("active");
        pageTitle.textContent = titles[target];
    });
});


/* DARK / LIGHT MODE */
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    themeToggle.textContent = isDark ? "☀" : "☾";
});


/* MAIN DIGITAL CLOCK */
let is24Hour = false;

function updateClock() {
    const now = new Date();
    let hours = now.getHours();

    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    let period = "";

    if (!is24Hour) {
        period = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
    }

    hours = String(hours).padStart(2, "0");

    document.getElementById("clock").textContent =
        `${hours}:${minutes}:${seconds}`;

    document.getElementById("period").textContent = period;

    document.getElementById("date").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const hour = now.getHours();
    let greeting = "Good Evening!";

    if (hour < 12) greeting = "Good Morning!";
    else if (hour < 17) greeting = "Good Afternoon!";

    document.getElementById("greeting").textContent = greeting;
}

setInterval(updateClock, 1000);
updateClock();

document.getElementById("formatToggle").addEventListener("click", () => {
    is24Hour = !is24Hour;

    document.getElementById("formatToggle").textContent =
        is24Hour ? "Switch to 12-hour format" : "Switch to 24-hour format";

    updateClock();
});


/* WORLD CLOCK */
function updateWorldClock() {
    const cities = [
        { id: "chennaiTime", zone: "Asia/Kolkata" },
        { id: "londonTime", zone: "Europe/London" },
        { id: "newyorkTime", zone: "America/New_York" }
    ];

    cities.forEach(city => {
        document.getElementById(city.id).textContent =
            new Intl.DateTimeFormat("en-US", {
                timeZone: city.zone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true
            }).format(new Date());
    });
}

setInterval(updateWorldClock, 1000);
updateWorldClock();


/* ALARM */
let alarmTime = "";
let alarmTriggered = false;
let alarmSound = null;

document.getElementById("setAlarm").addEventListener("click", () => {
    alarmTime = document.getElementById("alarmTime").value;

    if (!alarmTime) {
        document.getElementById("alarmStatus").textContent =
            "Please select an alarm time.";
        return;
    }

    alarmTriggered = false;
    document.getElementById("alarmStatus").textContent =
        `Alarm set for ${alarmTime}`;
});

function playAlarmSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        alarmSound = new AudioContext();

        const oscillator = alarmSound.createOscillator();
        const gain = alarmSound.createGain();

        oscillator.connect(gain);
        gain.connect(alarmSound.destination);

        oscillator.type = "sine";
        oscillator.frequency.value = 880;
        gain.gain.value = 0.15;

        oscillator.start();

        window.alarmOscillator = oscillator;
    } catch (error) {
        console.log("Alarm sound could not start:", error);
    }
}

function checkAlarm() {
    if (!alarmTime || alarmTriggered) return;

    const now = new Date();
    const currentTime =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    if (currentTime === alarmTime && now.getSeconds() === 0) {
        alarmTriggered = true;
        document.getElementById("alarmStatus").textContent =
            "🔔 Alarm ringing!";

        playAlarmSound();
    }
}

setInterval(checkAlarm, 1000);

document.getElementById("stopAlarm").addEventListener("click", () => {
    if (window.alarmOscillator) {
        try {
            window.alarmOscillator.stop();
            window.alarmOscillator = null;
        } catch (error) {}
    }

    if (alarmSound) {
        alarmSound.close();
        alarmSound = null;
    }

    alarmTime = "";
    alarmTriggered = false;

    document.getElementById("alarmStatus").textContent =
        "Alarm stopped. Set a new alarm anytime.";
});


/* COUNTDOWN TIMER */
let timerInterval = null;
let remainingSeconds = 60;

const timerDisplay = document.getElementById("timerDisplay");

function showTimer() {
    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        `${String(hours).padStart(2, "0")}:` +
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;
}

function readTimerInputs() {
    const hours = Number(document.getElementById("timerHours").value);
    const minutes = Number(document.getElementById("timerMinutes").value);
    const seconds = Number(document.getElementById("timerSeconds").value);

    const values = [hours, minutes, seconds];

    if (
        values.some(value => !Number.isInteger(value) || value < 0) ||
        minutes > 59 ||
        seconds > 59
    ) {
        document.getElementById("timerStatus").textContent =
            "Enter valid time values.";
        return null;
    }

    const total = hours * 3600 + minutes * 60 + seconds;

    if (total <= 0) {
        document.getElementById("timerStatus").textContent =
            "Please enter a duration greater than zero.";
        return null;
    }

    return total;
}

document.getElementById("startTimer").addEventListener("click", () => {
    if (timerInterval) return;

    if (remainingSeconds <= 0) {
        const total = readTimerInputs();
        if (total === null) return;
        remainingSeconds = total;
    }

    if (remainingSeconds === 60 &&
        document.getElementById("timerStatus").textContent === "Ready to start") {
        const total = readTimerInputs();
        if (total === null) return;
        remainingSeconds = total;
    }

    document.getElementById("timerStatus").textContent = "Timer running...";

    timerInterval = setInterval(() => {
        remainingSeconds--;
        showTimer();

        if (remainingSeconds <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            document.getElementById("timerStatus").textContent =
                "⏰ Time is up!";
            alert("Countdown completed!");
        }
    }, 1000);
});

document.getElementById("pauseTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById("timerStatus").textContent = "Timer paused";
});

document.getElementById("resetTimer").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;

    const total = readTimerInputs();
    if (total !== null) {
        remainingSeconds = total;
        showTimer();
        document.getElementById("timerStatus").textContent = "Timer reset";
    }
});

showTimer();


/* STOPWATCH */
let stopwatchInterval = null;
let stopwatchStart = 0;
let elapsedTime = 0;
let lapCount = 0;

const stopwatchDisplay = document.getElementById("stopwatchDisplay");

function formatStopwatch(ms) {
    const totalCentiseconds = Math.floor(ms / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const hours = Math.floor(totalSeconds / 3600);

    return `${String(hours).padStart(2, "0")}:` +
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}.` +
        `${String(centiseconds).padStart(2, "0")}`;
}

function updateStopwatch() {
    const current = elapsedTime + (Date.now() - stopwatchStart);
    stopwatchDisplay.textContent = formatStopwatch(current);
}

document.getElementById("startStopwatch").addEventListener("click", () => {
    if (stopwatchInterval) {
        clearInterval(stopwatchInterval);
        stopwatchInterval = null;
        elapsedTime += Date.now() - stopwatchStart;

        document.getElementById("startStopwatch").textContent = "Resume";
    } else {
        stopwatchStart = Date.now();

        stopwatchInterval = setInterval(updateStopwatch, 30);
        document.getElementById("startStopwatch").textContent = "Pause";
    }
});

document.getElementById("lapStopwatch").addEventListener("click", () => {
    if (!stopwatchInterval) return;

    lapCount++;
    const current = elapsedTime + (Date.now() - stopwatchStart);

    const li = document.createElement("li");
    li.innerHTML = `<span>Lap ${lapCount}</span><span>${formatStopwatch(current)}</span>`;

    document.getElementById("lapList").prepend(li);
});

document.getElementById("resetStopwatch").addEventListener("click", () => {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    elapsedTime = 0;
    lapCount = 0;

    stopwatchDisplay.textContent = "00:00:00.00";
    document.getElementById("startStopwatch").textContent = "Start";
    document.getElementById("lapList").innerHTML = "";
});


/* MINI CALENDAR */
let calendarDate = new Date();

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    document.getElementById("monthYear").textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const grid = document.getElementById("calendarGrid");
    grid.innerHTML = "";

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    dayNames.forEach(day => {
        const div = document.createElement("div");
        div.className = "day-name";
        div.textContent = day;
        grid.appendChild(div);
    });

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "empty";
        grid.appendChild(empty);
    }

    const today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
        const div = document.createElement("div");
        div.textContent = day;

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            div.classList.add("today");
        }

        grid.appendChild(div);
    }
}

document.getElementById("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();


/* WEATHER */
document.getElementById("searchWeather").addEventListener("click", getWeather);

document.getElementById("cityInput").addEventListener("keydown", event => {
    if (event.key === "Enter") getWeather();
});

async function getWeather() {
    const city = document.getElementById("cityInput").value.trim();
    const result = document.getElementById("weatherResult");

    if (!city) {
        result.innerHTML = "<p>Please enter a city name.</p>";
        return;
    }

    result.innerHTML = "<p>Loading weather...</p>";

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) throw new Error("Location search failed");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            result.innerHTML = "<p>City not found. Try another city.</p>";
            return;
        }

        const place = geoData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
        );

        if (!weatherResponse.ok) throw new Error("Weather request failed");

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        const weatherTypes = {
            0: ["☀️", "Clear sky"],
            1: ["🌤️", "Mainly clear"],
            2: ["⛅", "Partly cloudy"],
            3: ["☁️", "Overcast"],
            45: ["🌫️", "Fog"],
            48: ["🌫️", "Depositing rime fog"],
            51: ["🌦️", "Light drizzle"],
            53: ["🌦️", "Drizzle"],
            55: ["🌧️", "Dense drizzle"],
            61: ["🌧️", "Slight rain"],
            63: ["🌧️", "Moderate rain"],
            65: ["🌧️", "Heavy rain"],
            71: ["🌨️", "Slight snow"],
            73: ["🌨️", "Moderate snow"],
            75: ["❄️", "Heavy snow"],
            80: ["🌦️", "Rain showers"],
            81: ["🌧️", "Moderate rain showers"],
            82: ["⛈️", "Heavy rain showers"],
            95: ["⛈️", "Thunderstorm"]
        };

        const weather = weatherTypes[current.weather_code] ||
            ["🌡️", "Weather update"];

        result.innerHTML = `
            <div class="weather-symbol">${weather[0]}</div>
            <h2>${current.temperature_2m}°C</h2>
            <h3>${weather[1]}</h3>
            <p>${place.name}, ${place.country}</p>
            <p>Feels like: ${current.apparent_temperature}°C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind speed: ${current.wind_speed_10m} km/h</p>
        `;

    } catch (error) {
        result.innerHTML =
            "<p>Unable to load weather. Please check your internet connection and try again.</p>";
    }
}


/* DAILY MOTIVATION */
const quotes = [
    ["Great things take time. Keep going!", "Daily Reminder"],
    ["Believe in yourself and keep learning.", "Daily Reminder"],
    ["Small steps every day lead to big results.", "Daily Reminder"],
    ["Your future is created by what you do today.", "Daily Reminder"],
    ["Progress matters more than perfection.", "Daily Reminder"],
    ["Every day is a new opportunity to grow.", "Daily Reminder"],
    ["Stay curious. Keep creating. Keep improving.", "Daily Reminder"]
];

let lastQuote = -1;

document.getElementById("newQuote").addEventListener("click", () => {
    let randomIndex;

    do {
        randomIndex = Math.floor(Math.random() * quotes.length);
    } while (randomIndex === lastQuote);

    lastQuote = randomIndex;

    document.getElementById("quoteText").textContent =
        quotes[randomIndex][0];

    document.getElementById("quoteAuthor").textContent =
        "— " + quotes[randomIndex][1];
});

const input = document.querySelector("#cityInput");
const button = document.querySelector("#getWeather");
const locationBtn = document.querySelector("#getLocationWeather");
const result = document.querySelector("#weatherResult");

const apikey = "96fe833e2be6be7c366ed3b110a9b32a";

function setBackground (weather) {
    weather = weather.toLowerCase();

    if(weather.includes("clear")) {
        document.body.style.background = "linear-gradient(to right, #f7971e, #ffd200)";
    }
    else if (weather.includes("cloud")) {
        document.body.style.background = "linear-gradient(to right, #757f9a, #d7dde8)";
    }
    else if (weather.includes("rain")) {
        document.body.style.background = "linear-gradient(to right, #373b44, #4286f4)";
    }
    else if (weather.includes("haze") || weather.includes("fog")) {
        document.body.style.background = "linear-gradient(to right, #3e5151, #decba4)";
    }
    else {
        document.body.style.background = "#111";
    }
}

// city search
button.addEventListener("click", function () {
    const city = input.value;
    localStorage.setItem("lastCity", city);

    if (city.trim() === "") {
        result.innerHTML =  '<p style="color: orange;">⚠️ Please enter a city name</p>';
        return;
    }

    result.innerHTML = '<div class="loader"></div>';
    result.classList.add("Loading..");

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apikey}&units=metric`)
        .then(response => response.json())
        .then(data => {
            console.log("LOCATION DATA:", data);
            console.log(data);

            // ❌ Error handling
            if (data.cod != 200) {
                result.innerHTML = '<p style="color:red;">City not found ❌"</p>';
                return;
            }

            const temp = data.main.temp;
            const weather = data.weather[0].description;

            setBackground(weather);

            const humidity = data.main.humidity;
            const wind = data.wind.speed;

            //feels like
            const feels = data.main.feels_like;

            // icon
            const icon = data.weather[0].icon;
            const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

            // capitalize weather text
            const capitalizedWeather =
                weather.charAt(0).toUpperCase() + weather.slice(1);

            result.innerHTML = `
                <img src="${iconUrl}" alt="weather icon">
                <p><strong>City:</strong> ${data.name}</p>
                <p><strong>Temperature:</strong> ${temp}°C</p>
                <p><strong>Feels Like:</strong> ${feels}°C</p>
                <p><strong>Weather:</strong> ${capitalizedWeather}</p>
                <p><strong>Humidity:</strong> ${humidity}%</p>
                <p><strong>Wind Speed:</strong> ${wind} m/s</p>
            `;

            // clear input
            input.value = "";
        })
        .catch(error => {
            console.log(error);
            result.innerHTML = "Error fetching weather ❌";
        });

        result.innerHTML = '....';

        result.classList.remove("loading");
});


// ⌨️ Enter key support
input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        button.click();
    }
});

// Location Weather
locationBtn.addEventListener("click", function () {

    result.innerHTML = "Getting Your Location...";

    navigator.geolocation.getCurrentPosition(function (position) {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        console.log("LAT:", lat, "LON:", lon);

        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apikey}&units=metric`)
            .then(response => response.json())
            .then(data => {

                console.log("LOCATION DATA:", data);

                const temp = data.main.temp;
                const weather = data.weather[0].description;
                
                //for city name
                const cityName = data.name;

                //feels like
                const feels = data.main.feels_like;

                setBackground(weather);

                const humidity = data.main.humidity;
                const wind = data.wind.speed;

                const icon = data.weather[0].icon;
                const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

                const capitalizedWeather =
                    weather.charAt(0).toUpperCase() + weather.slice(1);

                result.innerHTML = `
                    <img src="${iconUrl}" alt="weather icon">
                    <p><strong>Temperature:</strong> ${temp}°C</p>
                    <p><strong>Feels Like:</strong> ${feels}°C</p>
                    <p><strong>Weather:</strong> ${capitalizedWeather}</p>
                    <p><strong>Humidity:</strong> ${humidity}%</p>
                    <p><strong>Wind:</strong> ${wind} m/s</p>
                    
                `;
            })
            .catch(error => {
                console.log(error);
                result.innerHTML = "Error fetching location weather ❌";
            });

    }, function (error) {
        console.log(error);
        result.innerHTML = "Location Access Denied ❌";
    });
});


window.addEventListener("load", function() {
    const savedCity = localStorage.getItem("lastCity");

    if (savedCity) {
        input.value = savedCity;
        result.innerHTML = "Loading saved city...";
        button.click(); // auto fetch
    }
})
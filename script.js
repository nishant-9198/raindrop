// console.log("hello jee");

// // we make async function kyu ki network call ka output kb aaye ga pta nhi hai and we do api call by fetch function
// const API_key = "38a85b2a4a916940883c3e4771476d69";
// async function showWeathere(){
//    try{
//     let city = "goa";
//     const response  = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_key}`);// api call
// // fetch api through promise
//     const data = await response.json();// await ish liye nlgate hai taki ish l;ine ke baad hi agli line run ho
//     console.log("Weather data:-> ", data);
//    let newPara = document.createElement('p');
//     newPara.textContent = `${data?.main?.temp.toFixed(2)}°C`// used to shw the data on browser
//     //in above line have used optional chaning operator
//     // ? this is used to check wether paticular data is present or not
//     //and it will not throught error if that object is not present
//     document.body.appendChild(newPara);
//    }

//    catch(err){
//     console.log("Error found",err);
//    }
   
// }

// fetching the tab first
const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weatherContainer");

const grantAccessContainer = document.querySelector(".grantLocationContainer");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loadingContainer");
const userInfoContainer = document.querySelector(".userInfoContainer");

// initial variables
let currentTab = userTab;
const API_key = "38a85b2a4a916940883c3e4771476d69";
currentTab.classList.add("current-Tab"); // css property add kiya
getformSessionStorage();

// ab tab pe click karne pe page change ho i.e adding the event listener to the your weather and search weather
function switchTab(clickedTab) {
    if (clickedTab !== currentTab) {
        currentTab.classList.remove("current-Tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-Tab");

        if (!searchForm.classList.contains("active")) {
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        } else {
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            getformSessionStorage(); // Get weather data from sessionStorage for user location
        }
    }
}

userTab.addEventListener("click", () => {
    switchTab(userTab);
});

searchTab.addEventListener("click", () => {
    switchTab(searchTab);
});

// check if coordinates are already present in session storage
function getformSessionStorage() {
    const localCoordinates = sessionStorage.getItem("user-cooordinate");
    if (!localCoordinates) {
        grantAccessContainer.classList.add("active");
    } else {
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates) {
    const { lat, lon } = coordinates;
    grantAccessContainer.classList.remove("active");
    loadingScreen.classList.add("active");

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_key}`
        );
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch (err) {
        loadingScreen.classList.remove("active");
        alert("Error fetching weather data. Please try again.");
    }
}

function renderWeatherInfo(weatherInfo) {
    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");
    const desc = document.querySelector("[data-weatherDiscription]");
    const weatherIcon = document.querySelector("[data-weatherIcon]");
    const temp = document.querySelector("[data-temp]");
    const windspeed = document.querySelector("[data-windspee]");
    const humidity = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");

    cityName.innerText = weatherInfo?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText = weatherInfo?.weather?.[0]?.description;
    weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText = (weatherInfo?.main?.temp - 273.15).toFixed(1); // Convert Kelvin to Celsius
    windspeed.innerText = weatherInfo?.wind?.speed;
    humidity.innerText = weatherInfo?.main?.humidity;
    cloudiness.innerText = weatherInfo?.clouds?.all;
}

function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition);
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

function showPosition(position) {
    const userCoordinates = {
        lat: position.coords.latitude, // Corrected from latitudes to latitude
        lon: position.coords.longitude,
    };

    sessionStorage.setItem("user-cooordinate", JSON.stringify(userCoordinates)); // Corrected the session key
    fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

const searchInput = document.querySelector("[data-searchInput]"); // Correct the input selector

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let cityName = searchInput.value;

    if (cityName === "") {
        return;
    } else {
        fetchSearchWeatherInfo(cityName);
    }
});

async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_key}`
        );
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch (err) {
        loadingScreen.classList.remove("active");
        alert("Error fetching weather data. Please check the city name.");
    }
}

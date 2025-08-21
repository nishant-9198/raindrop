//feching the tab first

const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weatherContainer");

const grantAccessContainer = document.querySelector(".grantLocationContainer");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loadingContainer");
const userInfoContainer = document.querySelector(".userInfoContainer");


//initail variable need

//by default your weather pe rahenge
let currentTab = userTab;
const API_key = "38a85b2a4a916940883c3e4771476d69";
currentTab.classList.add("current-Tab");// css property add kiya
getformSessionStorage();
// ek kaam baki hai


// ab tab pe click karne pe page change ho i.e adding the event listner to the your weather and search weather

function switchTab(clickedTab) {
    // agr jis tab pe hai ushi pe click kiya then koee change nhi hona chahiye
    //so we use if condition
    if (clickedTab != currentTab) {
        currentTab.classList.remove("current-Tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-Tab");


        // now clicked tab abhi active nhi hoga to ushe active karenge aur baki do tab se remove karenge active class ko
        if (!searchForm.classList.contains("active")) {
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");

        }
        else {
            // me pehle seach weather wale tab tha ab your weathere ko active karna hai
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            // ab me your weather wale section me aa gyua hu toh weather bhi display karni [padegi]
            //so lets chech  local storage for coordinate, if we have saved them
            getformSessionStorage();
        }
    }
}
userTab.addEventListener("click", () => {
    // passing clicked tab as ainput parameter 
    switchTab(userTab);
});

searchTab.addEventListener("click", () => {
    // passing clicked tab as a input parameter 
    switchTab(searchTab);
});


// check if coordinates atre already present in sesssion storage

function getformSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-cooordinate");
    if(!localCoordinates){
        // agar local coordinates are not available grant access wali s creen visible karo
        grantAccessContainer.classList.add("active");

    }
    else{
        // coordinates present hai
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function  fetchUserWeatherInfo(coordinates ) {
    const {lat, lon} = coordinates;
    console.log(lat,lon);
    // make grant screen invisible
    grantAccessContainer.classList.remove("active");
    // make loader visible 
    loadingScreen.classList.add("active");

    //api call
  try{
   
    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_key}`
    );
    const data = await response.json();
    loadingScreen.classList.remove("active");
    userInfoContainer.classList.add("active");
    renderWeatherInfo(data);
  }
  catch(err){
//hw
        loadingScreen.classList.remove("active");
        alert("Error fetching weather data. Please try again.");
  }

}

function renderWeatherInfo(weatherInfo){
    // firstly we  have to mfetch the  element

    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");
    const desc = document.querySelector("[data-weatherDiscription]");
    const weatherIcon = document.querySelector("[data-weatherIcon]");
    const temp = document.querySelector("[data-temp]");
    const windspeed = document.querySelector("[data-windspeed]");
    const humidity = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");

    // optional chaining parameter is to access nested particular property from json object
    // and it will not throught error if that object is not present
    console.log(weatherInfo);
    cityName.innerText = weatherInfo?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText = weatherInfo?.weather?.[0]?.description;
    weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText =     temp.innerText = `${(weatherInfo?.main?.temp - 273.15).toFixed(1)}°C`; // Convert Kelvin to Celsius

    windspeed.innerText =`${ weatherInfo?.wind?.speed} m/s`;
    humidity.innerText = `${weatherInfo?.main?.humidity} %`;
    cloudiness.innerText =`${ weatherInfo?.clouds?.all} %`;
}
 
function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        //hw- show an alert for no geo location avilable
    }
}

function showPosition(position){
     const  userCoordinates = {
        lat:position.coords.latitude,
        lon: position.coords.longitude,
     }

     sessionStorage.setItem("user-coordinates",JSON.stringify(userCoordinates));
     fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click",getLocation);

const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    let cityName = searchInput.value;

    if(cityName === ""){
        return;
    }
    else{
        fetchSearchWeatherInfo(cityName);

    }
        
})

async function fetchSearchWeatherInfo(city){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");

    try{
        const response  = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_key}`);

        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");

        renderWeatherInfo(data);
    }
    catch(err){
        loadingScreen.classList.remove("active");
        alert(err.message || "Error fetching weather data. Please try again.");
    }
}
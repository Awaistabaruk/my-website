let city = document.querySelector(".city");
let date = document.querySelector(".date");
let input = document.querySelector(".input");
let temp = document.querySelector(".temp");
let search = document.querySelector("button");
let cond = document.querySelector(".condition");
let speed = document.querySelector(".spd");
let direction = document.querySelector(".dirc");

let tempra = document.querySelector(".tempra");
let datee = document.querySelector(".datee");
let tempra2 = document.querySelector(".tempra2");
let datee2 = document.querySelector(".datee2");

let tempra3 = document.querySelector(".tempra3");
let datee3 = document.querySelector(".datee3");
let tempra4 = document.querySelector(".tempra4");
let datee4 = document.querySelector(".datee4");

let a;
let b;

let cityname = "";
search.addEventListener("click", () => {

    cityname = input.value;
    city.innerText = input.value.toUpperCase();

    if (city.innerText === "ISLAMABAD") {
        a = 33.6844;
        b = 73.0479;
    } else if (city.innerText === "LAHORE") {
        a = 31.5497;
        b = 74.3436;
    } else if (city.innerText === "KARACHI") {
        a = 24.8607;
        b = 67.0011;
    } else if (city.innerText === "PESHAWAR") {
        a = 34.0151;
        b = 71.5249;
    } else if (city.innerText === "QUETTA") {
        a = 30.1798;
        b = 66.9750;
    } else if (city.innerText === "FAISALABAD") {
        a = 31.4504;
        b = 73.1350;
    } else if (city.innerText === "RAWALPINDI") {
        a = 33.5651;
        b = 73.0169;
    } else if (city.innerText === "MULTAN") {
        a = 30.1575;
        b = 71.5249;
    } else if (city.innerText === "SIALKOT") {
        a = 32.4945;
        b = 74.5229;
    } else if (city.innerText === "GUJRANWALA") {
        a = 32.1877;
        b = 74.1945;
    } else if (city.innerText === "BAHAWALPUR") {
        a = 29.3956;
        b = 71.6833;
    } else if (city.innerText === "SUKKUR") {
        a = 27.7052;
        b = 68.8574;
    } else if (city.innerText === "HYDERABAD") {
        a = 25.3960;
        b = 68.3578;
    } else if (city.innerText === "ABBOTTABAD") {
        a = 34.1688;
        b = 73.2215;
    } else if (city.innerText === "MUZAFFARABAD") {
        a = 34.3550;
        b = 73.4711;
    } else if (city.innerText === "DERA GHAZI KHAN") {
        a = 30.0561;
        b = 70.6348;
    } else if (city.innerText === "SARGODHA") {
        a = 32.0836;
        b = 72.6711;
    } else if (city.innerText === "LARKANA") {
        a = 27.5637;
        b = 68.2120;
    } else if (city.innerText === "JHELUM") {
        a = 32.9344;
        b = 73.7311;
    } else if (city.innerText === "NAWABSHAH") {
        a = 26.2483;
        b = 68.4096;
    }

    const weatherDescriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog and depositing rime fog",
        48: "Fog and depositing rime fog",
        51: "Drizzle: Light intensity",
        53: "Drizzle: Moderate intensity",
        55: "Drizzle: Dense intensity",
        56: "Freezing drizzle: Light intensity",
        57: "Freezing drizzle: Dense intensity",
        61: "Rain: Slight intensity",
        63: "Rain: Moderate intensity",
        65: "Rain: Heavy intensity",
        66: "Freezing rain: Light intensity",
        67: "Freezing rain: Heavy intensity",
        71: "Snowfall: Slight intensity",
        73: "Snowfall: Moderate intensity",
        75: "Snowfall: Heavy intensity",
        77: "Snow grains",
        80: "Rain showers: Slight intensity",
        81: "Rain showers: Moderate intensity",
        82: "Rain showers: Violent intensity",
        85: "Snow showers: Slight intensity",
        86: "Snow showers: Heavy intensity",
        95: "Thunderstorm: Slight or moderate",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail"
    };

    let getdata = async () => {

        try {
            let currentt_weather = `https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&current_weather=true`;
            let pred_weather = `https://api.open-meteo.com/v1/forecast?latitude=${a}&longitude=${b}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto
            `;

            let response = await fetch(currentt_weather);
            let DATA = await response.json();

            let response2 = await fetch(pred_weather);
            let DATA2 = await response2.json();


            let data = DATA2.daily;
            datee.innerText = data.time[1];
            tempra.innerText = `${data.temperature_2m_max[1]} C`;


            datee2.innerText = data.time[2];
            tempra2.innerText = `${data.temperature_2m_max[2]} C`;

            datee3.innerText = data.time[3];
            tempra3.innerText = `${data.temperature_2m_max[3]} C`;

            datee4.innerText = data.time[4];
            tempra4.innerText = `${data.temperature_2m_max[4]} C`;

            temp.innerText = `${DATA.current_weather.temperature} C`;
            date.innerText = DATA.current_weather.time.slice(0, 10);

            let code = DATA.current_weather.weathercode;
            cond.innerText = weatherDescriptions[code];

            speed.innerText = `${DATA.current_weather.windspeed} km/h`;
            direction.innerText = `${DATA.current_weather.winddirection}°`;

        } catch (error) {
            console.error("API Error:", error.message || error);
        }
    };

    getdata();

});



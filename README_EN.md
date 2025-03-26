# Real-time Weather Visualization System

English | [简体中文](README.md)

This is a real-time weather visualization system based on Three.js that dynamically renders weather effects such as rain, snow, and cloud layers according to weather data provided by the OpenWeatherMap API.

## Features

- Real-time weather effects display in 3D scene
- Support for dynamic rendering of various weather effects including rain, snow, and cloud layers
- Automatic scene lighting and background adjustment based on weather conditions
- Global city weather search support
- Responsive design, adapting to different screen sizes
- Beautiful data visualization components for intuitive display of humidity, wind speed, and pressure data
- Smooth scene transitions and animation effects using GSAP
- Local storage for API keys, eliminating the need for repeated input
- Automatic use of simulated data when no API key is available, ensuring normal application operation

## Tech Stack

- Three.js - 3D rendering library
- Vite - Build tool
- Axios - HTTP request library
- GSAP - Animation library
- OpenWeatherMap API - Weather data source

## Installation and Running

1. Clone or download this project
2. Install dependencies:
   ```
   npm install
   ```
3. After launching the application, enter your OpenWeatherMap API key at the bottom of the interface and click save
   > Note: If no API key is set, the system will use simulated data for demonstration

4. Start the development server:
   ```
   npm run dev
   ```

## Usage

1. Enter a city name in the search box at the top right of the page (e.g., Beijing, Tokyo, New York, etc.)
2. Click the search button or press Enter to query the weather
3. The system will automatically render corresponding visual effects based on current weather conditions
4. Use mouse drag and wheel scroll to adjust the viewing angle
5. The right side of the interface displays current weather information, including temperature, humidity, wind speed, and pressure data
6. To change the API key, you can set it in the input box at the bottom of the page

## Weather Effects Description

- **Rain**: Displays rain drop effects with varying density based on rainfall intensity
- **Snow**: Shows falling snowflake effects, with snow density affected by snowfall amount
- **Cloudy**: Displays floating cloud layer effects, with cloud coverage adjusting according to weather conditions
- **Fog/Haze**: Shows low-lying cloud effects to simulate fog
- **Sunny**: Displays bright sky with minimal clouds

## Getting an API Key

To obtain an OpenWeatherMap API key, visit: https://openweathermap.org/

1. Register for an account
2. After logging in, visit the API Keys page
3. Generate a new API key
4. Copy the key into the project

## License

MIT
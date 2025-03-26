import axios from 'axios';

export class WeatherAPI {
  constructor() {
    // OpenWeatherMap API配置
    this.apiKey = localStorage.getItem('weatherApiKey') || ''; // 从本地存储获取API密钥
    this.baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
  }
  
  /**
   * 设置API密钥
   * @param {string} apiKey - API密钥
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
    // 保存到本地存储中
    localStorage.setItem('weatherApiKey', apiKey);
    return this.apiKey;
  }
  
  /**
   * 获取指定城市的天气数据
   * @param {string} city - 城市名称
   * @returns {Promise<Object>} - 天气数据对象
   */
  async getWeatherData(city) {
    try {
      // 如果API密钥为空，使用模拟数据
      if (!this.apiKey) {
        console.warn('API密钥未设置，使用模拟数据');
        return this.getMockWeatherData(city);
      }
      
      // 发送API请求
      const response = await axios.get(this.baseUrl, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric', // 使用摄氏度
          lang: 'zh_cn' // 中文天气描述
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('获取天气数据失败:', error);
      console.log('使用模拟数据作为备用');
      // 当API请求失败时，返回模拟数据而不是抛出错误
      return this.getMockWeatherData(city);
    }
  }
  
  /**
   * 获取模拟天气数据（当API密钥未设置时使用）
   * @param {string} city - 城市名称
   * @returns {Object} - 模拟的天气数据对象
   */
  getMockWeatherData(city) {
    // 随机生成天气ID
    // 2xx: 雷暴, 3xx: 毛毛雨, 5xx: 雨, 6xx: 雪, 7xx: 雾/霾, 800: 晴, 80x: 多云
    const weatherTypes = [200, 300, 500, 600, 700, 800, 801];
    const weatherId = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
    
    // 根据天气ID生成对应的描述
    let description;
    if (weatherId === 200) description = '雷暴';
    else if (weatherId === 300) description = '毛毛雨';
    else if (weatherId === 500) description = '雨';
    else if (weatherId === 600) description = '雪';
    else if (weatherId === 700) description = '雾';
    else if (weatherId === 800) description = '晴';
    else description = '多云';
    
    // 生成随机温度 (-10 到 35 度)
    const temp = Math.floor(Math.random() * 45) - 10;
    
    // 生成随机湿度 (30% 到 100%)
    const humidity = Math.floor(Math.random() * 70) + 30;
    
    // 生成随机风速 (0 到 10 m/s)
    const windSpeed = Math.floor(Math.random() * 100) / 10;
    
    // 获取当前时间戳
    const now = Math.floor(Date.now() / 1000);
    
    // 模拟日出日落时间（当前时间前后6小时）
    const sunrise = now - 6 * 3600;
    const sunset = now + 6 * 3600;
    
    return {
      name: city,
      sys: {
        country: 'CN',
        sunrise,
        sunset
      },
      main: {
        temp,
        humidity
      },
      weather: [
        {
          id: weatherId,
          description
        }
      ],
      wind: {
        speed: windSpeed
      },
      dt: now
    };
  }
}
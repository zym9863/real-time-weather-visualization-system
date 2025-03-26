import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { WeatherAPI } from './api/weatherAPI.js';
import { RainEffect } from './effects/RainEffect.js';
import { SnowEffect } from './effects/SnowEffect.js';
import { CloudEffect } from './effects/CloudEffect.js';
import { gsap } from 'gsap';

class WeatherVisualization {
  constructor() {
    // 初始化场景
    this.initScene();
    
    // 初始化天气API
    this.weatherAPI = new WeatherAPI();
    
    // 初始化天气效果
    this.initWeatherEffects();
    
    // 初始化事件监听
    this.initEventListeners();
    
    // 默认加载北京的天气
    this.loadWeatherData('Beijing');
    
    // 开始动画循环
    this.animate();
  }
  
  initScene() {
    // 创建场景
    this.scene = new THREE.Scene();
    
    // 创建相机
    this.camera = new THREE.PerspectiveCamera(
      75, 
      window.innerWidth / window.innerHeight, 
      0.1, 
      1000
    );
    this.camera.position.z = 10;
    this.camera.position.y = 5;
    
    // 创建渲染器
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('scene-container').appendChild(this.renderer.domElement);
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    
    // 添加平行光模拟太阳光
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1);
    this.sunLight.position.set(10, 10, 10);
    this.scene.add(this.sunLight);
    
    // 添加地面
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x3a7e4f,
      roughness: 0.8,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    this.scene.add(ground);
    
    // 添加控制器
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    // 处理窗口大小变化
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }
  
  initWeatherEffects() {
    // 初始化各种天气效果
    this.rainEffect = new RainEffect(this.scene);
    this.snowEffect = new SnowEffect(this.scene);
    this.cloudEffect = new CloudEffect(this.scene);
    
    // 默认禁用所有效果
    this.disableAllEffects();
  }
  
  initEventListeners() {
    // 搜索按钮点击事件
    document.getElementById('search-btn').addEventListener('click', () => {
      const cityInput = document.getElementById('city-input');
      const city = cityInput.value.trim();
      if (city) {
        this.loadWeatherData(city);
      }
    });
    
    // 回车键搜索
    document.getElementById('city-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const city = e.target.value.trim();
        if (city) {
          this.loadWeatherData(city);
        }
      }
    });
    
    // API密钥保存按钮点击事件
    document.getElementById('save-api-key-btn').addEventListener('click', () => {
      this.saveApiKey();
    });
    
    // API密钥输入框回车键保存
    document.getElementById('api-key').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.saveApiKey();
      }
    });
    
    // 如果已有API密钥，则填充到输入框中
    const savedApiKey = localStorage.getItem('weatherApiKey');
    if (savedApiKey) {
      document.getElementById('api-key').value = savedApiKey;
    }
  }
  
  async loadWeatherData(city) {
    try {
      // 显示加载中状态
      document.getElementById('location').textContent = `位置: 加载中...`;
      
      // 获取天气数据
      const weatherData = await this.weatherAPI.getWeatherData(city);
      
      // 更新UI显示
      this.updateWeatherInfo(weatherData);
      
      // 根据天气数据更新视觉效果
      this.updateWeatherEffects(weatherData);
    } catch (error) {
      console.error('加载天气数据失败:', error);
      document.getElementById('location').textContent = `位置: 加载失败`;
    }
  }
  
  updateWeatherInfo(data) {
    // 更新天气信息面板
    document.getElementById('location').textContent = `位置: ${data.name}, ${data.sys.country}`;
    
    // 使用GSAP动画更新温度值
    const tempElement = document.getElementById('temperature-value');
    gsap.to(tempElement, {
      innerHTML: `${Math.round(data.main.temp)}°C`,
      duration: 1,
      ease: 'power2.out',
      onUpdate: function() {
        // 根据温度值改变颜色
        const temp = data.main.temp;
        let color = '#FFFFFF';
        if (temp > 30) color = '#FF5722';
        else if (temp > 20) color = '#FF9800';
        else if (temp > 10) color = '#FFEB3B';
        else if (temp > 0) color = '#8BC34A';
        else color = '#00BCD4';
        
        tempElement.style.color = color;
      }
    });
    
    document.getElementById('condition-value').textContent = data.weather[0].description;
    
    // 更新数据可视化组件
    this.animateDataCircle('humidity-value', 0, data.main.humidity, '%');
    this.animateDataCircle('wind-value', 0, data.wind.speed, 'm/s');
    
    // 添加气压数据（如果存在）
    if (data.main.pressure) {
      this.animateDataCircle('pressure-value', 0, data.main.pressure, 'hPa');
    }
    
    // 添加脉动动画效果
    gsap.to('.data-circle', {
      scale: 1.05,
      duration: 0.5,
      yoyo: true,
      repeat: 1,
      ease: 'power1.inOut',
      stagger: 0.1
    });
  }
  
  /**
   * 为数据圆环添加动画效果
   * @param {string} elementId - 元素ID
   * @param {number} startValue - 起始值
   * @param {number} endValue - 结束值
   * @param {string} unit - 单位
   */
  animateDataCircle(elementId, startValue, endValue, unit) {
    const element = document.getElementById(elementId);
    const obj = { value: startValue };
    
    gsap.to(obj, {
      value: endValue,
      duration: 1.5,
      ease: 'power2.out',
      onUpdate: function() {
        element.textContent = `${Math.round(obj.value)}${unit}`;
      }
    });
  }
  
  updateWeatherEffects(data) {
    // 禁用所有效果
    this.disableAllEffects();
    
    // 获取天气ID和时间
    const weatherId = data.weather[0].id;
    const isDay = this.isDay(data.sys.sunrise, data.sys.sunset, data.dt);
    
    // 更新场景背景色和光照
    this.updateSceneEnvironment(weatherId, isDay);
    
    // 根据天气ID启用相应效果
    if (weatherId >= 200 && weatherId < 600) {
      // 雨天 (包括雷雨、毛毛雨等)
      this.rainEffect.enable(weatherId);
      this.cloudEffect.enable(0.8); // 多云
    } else if (weatherId >= 600 && weatherId < 700) {
      // 雪天
      this.snowEffect.enable(weatherId);
      this.cloudEffect.enable(0.7); // 多云
    } else if (weatherId >= 700 && weatherId < 800) {
      // 雾、霾等
      this.cloudEffect.enable(0.5, true); // 低云/雾
    } else if (weatherId === 800) {
      // 晴天
      this.cloudEffect.enable(0.1); // 少量云
    } else if (weatherId > 800 && weatherId < 900) {
      // 多云
      this.cloudEffect.enable(0.6); // 多云
    }
  }
  
  /**
   * 保存API密钥
   */
  saveApiKey() {
    const apiKeyInput = document.getElementById('api-key');
    const apiKey = apiKeyInput.value.trim();
    
    if (apiKey) {
      // 设置API密钥
      this.weatherAPI.setApiKey(apiKey);
      
      // 显示保存成功提示
      const originalPlaceholder = apiKeyInput.placeholder;
      apiKeyInput.placeholder = '保存成功!';
      apiKeyInput.value = '';
      
      // 3秒后恢复原来的placeholder
      setTimeout(() => {
        apiKeyInput.placeholder = originalPlaceholder;
      }, 3000);
      
      // 重新加载当前城市的天气数据
      const cityInput = document.getElementById('city-input');
      const city = cityInput.value.trim();
      if (city) {
        this.loadWeatherData(city);
      }
    }
  }
  
  updateSceneEnvironment(weatherId, isDay) {
    const container = document.getElementById('scene-container');
    const root = document.documentElement;
    
    // 使用GSAP动画过渡背景色
    if (isDay) {
      // 白天场景
      if (weatherId >= 200 && weatherId < 300) {
        // 雷暴
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--storm-primary-start), var(--storm-primary-end))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 0.3, duration: 2 });
        
        // 添加闪电效果
        this.createLightningEffect();
      } else if (weatherId >= 300 && weatherId < 600) {
        // 雨天
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--rainy-primary-start), var(--rainy-primary-end))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 0.4, duration: 2 });
      } else if (weatherId >= 600 && weatherId < 700) {
        // 雪天
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--snowy-primary-start), var(--snowy-primary-end))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 0.7, duration: 2 });
      } else if (weatherId >= 700 && weatherId < 800) {
        // 雾、霾
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--cloudy-primary-start), var(--cloudy-primary-end))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 0.5, duration: 2 });
      } else if (weatherId === 800) {
        // 晴天
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--sunny-primary-start), var(--sunny-primary-end))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 1.0, duration: 2 });
      } else {
        // 多云
        gsap.to(container, {
          background: `linear-gradient(135deg, var(--cloudy-primary-start), var(--cloudy-secondary-start))`,
          duration: 3
        });
        gsap.to(this.sunLight, { intensity: 0.8, duration: 2 });
      }
    } else {
      // 夜间场景
      gsap.to(container, {
        background: 'linear-gradient(135deg, #0a0a20, #1a1a2a)',
        duration: 3
      });
      gsap.to(this.sunLight, { intensity: 0.2, duration: 2 });
    }
  }
  
  /**
   * 创建闪电效果
   */
  createLightningEffect() {
    // 随机闪电间隔
    const nextLightning = () => {
      const delay = 2 + Math.random() * 8; // 2-10秒随机间隔
      
      setTimeout(() => {
        // 闪电效果
        const container = document.getElementById('scene-container');
        const lightning = document.createElement('div');
        lightning.style.position = 'absolute';
        lightning.style.top = '0';
        lightning.style.left = '0';
        lightning.style.width = '100%';
        lightning.style.height = '100%';
        lightning.style.backgroundColor = 'rgba(255, 255, 255, 0)';
        lightning.style.zIndex = '90';
        container.appendChild(lightning);
        
        // 闪电动画
        gsap.to(lightning, {
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          duration: 0.1,
          onComplete: () => {
            gsap.to(lightning, {
              backgroundColor: 'rgba(255, 255, 255, 0)',
              duration: 0.1,
              onComplete: () => {
                setTimeout(() => {
                  gsap.to(lightning, {
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    duration: 0.1,
                    onComplete: () => {
                      gsap.to(lightning, {
                        backgroundColor: 'rgba(255, 255, 255, 0)',
                        duration: 0.2,
                        onComplete: () => {
                          container.removeChild(lightning);
                          nextLightning();
                        }
                      });
                    }
                  });
                }, 100);
              }
            });
          }
        });
      }, delay * 1000);
    };
    
    nextLightning();
  }
  
  isDay(sunrise, sunset, current) {
    return current >= sunrise && current < sunset;
  }
  
  disableAllEffects() {
    this.rainEffect.disable();
    this.snowEffect.disable();
    this.cloudEffect.disable();
  }
  
  animate() {
    requestAnimationFrame(this.animate.bind(this));
    
    // 更新控制器
    this.controls.update();
    
    // 更新天气效果
    this.rainEffect.update();
    this.snowEffect.update();
    this.cloudEffect.update();
    
    // 渲染场景
    this.renderer.render(this.scene, this.camera);
  }
}

// 当DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new WeatherVisualization();
});
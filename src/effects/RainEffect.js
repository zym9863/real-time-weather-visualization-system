import * as THREE from 'three';

export class RainEffect {
  constructor(scene) {
    this.scene = scene;
    this.raindrops = null;
    this.isEnabled = false;
    this.rainIntensity = 1.0;
    
    // 预先创建雨滴材质
    this.rainMaterial = new THREE.PointsMaterial({
      color: 0xaaaaaa,
      size: 0.1,
      transparent: true,
      opacity: 0.6,
      vertexColors: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });
  }
  
  /**
   * 启用雨效果
   * @param {number} weatherId - 天气ID，用于调整雨的强度
   */
  enable(weatherId) {
    // 如果已经启用，先禁用再重新创建
    if (this.isEnabled) {
      this.disable();
    }
    
    // 根据天气ID调整雨的强度
    // 2xx: 雷暴, 3xx: 毛毛雨, 5xx: 雨
    if (weatherId >= 200 && weatherId < 300) {
      // 雷暴 - 大雨
      this.rainIntensity = 2.0;
    } else if (weatherId >= 300 && weatherId < 400) {
      // 毛毛雨 - 小雨
      this.rainIntensity = 0.5;
    } else {
      // 普通雨
      this.rainIntensity = 1.0;
    }
    
    // 创建雨滴
    this.createRaindrops();
    
    this.isEnabled = true;
  }
  
  /**
   * 禁用雨效果
   */
  disable() {
    if (this.raindrops) {
      this.scene.remove(this.raindrops);
      this.raindrops.geometry.dispose();
      this.raindrops = null;
    }
    
    this.isEnabled = false;
  }
  
  /**
   * 创建雨滴粒子系统
   */
  createRaindrops() {
    // 雨滴数量基于强度
    const raindropCount = Math.floor(15000 * this.rainIntensity);
    
    // 创建雨滴几何体
    const rainGeometry = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(raindropCount * 3);
    const rainVelocities = new Float32Array(raindropCount);
    
    // 设置雨滴的初始位置和速度
    for (let i = 0; i < raindropCount; i++) {
      const i3 = i * 3;
      
      // 随机位置 (x, y, z)
      rainPositions[i3] = (Math.random() * 2 - 1) * 50; // x: -50 到 50
      rainPositions[i3 + 1] = (Math.random() * 2 - 1) * 50 + 50; // y: 0 到 100
      rainPositions[i3 + 2] = (Math.random() * 2 - 1) * 50; // z: -50 到 50
      
      // 随机下落速度
      rainVelocities[i] = 0.1 + Math.random() * 0.3 * this.rainIntensity;
    }
    
    // 设置几何体属性
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    rainGeometry.setAttribute('velocity', new THREE.BufferAttribute(rainVelocities, 1));
    
    // 创建雨滴粒子系统
    this.raindrops = new THREE.Points(rainGeometry, this.rainMaterial);
    this.scene.add(this.raindrops);
  }
  
  /**
   * 更新雨滴位置
   */
  update() {
    if (!this.isEnabled || !this.raindrops) return;
    
    const positions = this.raindrops.geometry.attributes.position.array;
    const velocities = this.raindrops.geometry.attributes.velocity.array;
    const raindropCount = positions.length / 3;
    
    // 更新每个雨滴的位置
    for (let i = 0; i < raindropCount; i++) {
      const i3 = i * 3;
      
      // 雨滴下落
      positions[i3 + 1] -= velocities[i];
      
      // 如果雨滴落到地面以下，重置到顶部
      if (positions[i3 + 1] < -2) {
        positions[i3] = (Math.random() * 2 - 1) * 50;
        positions[i3 + 1] = 50;
        positions[i3 + 2] = (Math.random() * 2 - 1) * 50;
      }
    }
    
    // 更新几何体
    this.raindrops.geometry.attributes.position.needsUpdate = true;
  }
}
import * as THREE from 'three';

export class SnowEffect {
  constructor(scene) {
    this.scene = scene;
    this.snowflakes = null;
    this.isEnabled = false;
    this.snowIntensity = 1.0;
    this.time = 0;
    
    // 预先创建雪花材质
    this.snowMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.8,
      vertexColors: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      map: this.createSnowflakeTexture()
    });
  }
  
  /**
   * 创建雪花纹理
   * @returns {THREE.Texture} - 雪花纹理
   */
  createSnowflakeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 2
    );
    
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
  }
  
  /**
   * 启用雪效果
   * @param {number} weatherId - 天气ID，用于调整雪的强度
   */
  enable(weatherId) {
    // 如果已经启用，先禁用再重新创建
    if (this.isEnabled) {
      this.disable();
    }
    
    // 根据天气ID调整雪的强度
    // 6xx: 雪
    if (weatherId === 602) {
      // 暴雪
      this.snowIntensity = 2.0;
    } else if (weatherId === 600) {
      // 小雪
      this.snowIntensity = 0.5;
    } else {
      // 普通雪
      this.snowIntensity = 1.0;
    }
    
    // 创建雪花
    this.createSnowflakes();
    
    this.isEnabled = true;
  }
  
  /**
   * 禁用雪效果
   */
  disable() {
    if (this.snowflakes) {
      this.scene.remove(this.snowflakes);
      this.snowflakes.geometry.dispose();
      this.snowflakes = null;
    }
    
    this.isEnabled = false;
  }
  
  /**
   * 创建雪花粒子系统
   */
  createSnowflakes() {
    // 雪花数量基于强度
    const snowflakeCount = Math.floor(5000 * this.snowIntensity);
    
    // 创建雪花几何体
    const snowGeometry = new THREE.BufferGeometry();
    const snowPositions = new Float32Array(snowflakeCount * 3);
    const snowVelocities = new Float32Array(snowflakeCount);
    const snowSizes = new Float32Array(snowflakeCount);
    const snowAngles = new Float32Array(snowflakeCount);
    
    // 设置雪花的初始位置和属性
    for (let i = 0; i < snowflakeCount; i++) {
      const i3 = i * 3;
      
      // 随机位置 (x, y, z)
      snowPositions[i3] = (Math.random() * 2 - 1) * 50; // x: -50 到 50
      snowPositions[i3 + 1] = (Math.random() * 2 - 1) * 50 + 50; // y: 0 到 100
      snowPositions[i3 + 2] = (Math.random() * 2 - 1) * 50; // z: -50 到 50
      
      // 随机下落速度
      snowVelocities[i] = 0.05 + Math.random() * 0.1 * this.snowIntensity;
      
      // 随机雪花大小
      snowSizes[i] = 0.1 + Math.random() * 0.2;
      
      // 随机初始角度（用于漂浮效果）
      snowAngles[i] = Math.random() * Math.PI * 2;
    }
    
    // 设置几何体属性
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    snowGeometry.setAttribute('velocity', new THREE.BufferAttribute(snowVelocities, 1));
    snowGeometry.setAttribute('size', new THREE.BufferAttribute(snowSizes, 1));
    snowGeometry.setAttribute('angle', new THREE.BufferAttribute(snowAngles, 1));
    
    // 创建雪花粒子系统
    this.snowflakes = new THREE.Points(snowGeometry, this.snowMaterial);
    this.scene.add(this.snowflakes);
  }
  
  /**
   * 更新雪花位置
   */
  update() {
    if (!this.isEnabled || !this.snowflakes) return;
    
    this.time += 0.01;
    
    const positions = this.snowflakes.geometry.attributes.position.array;
    const velocities = this.snowflakes.geometry.attributes.velocity.array;
    const angles = this.snowflakes.geometry.attributes.angle.array;
    const snowflakeCount = positions.length / 3;
    
    // 更新每个雪花的位置
    for (let i = 0; i < snowflakeCount; i++) {
      const i3 = i * 3;
      
      // 雪花下落
      positions[i3 + 1] -= velocities[i];
      
      // 雪花漂浮效果（左右摆动）
      positions[i3] += Math.sin(this.time + angles[i]) * 0.02;
      
      // 如果雪花落到地面以下，重置到顶部
      if (positions[i3 + 1] < -2) {
        positions[i3] = (Math.random() * 2 - 1) * 50;
        positions[i3 + 1] = 50;
        positions[i3 + 2] = (Math.random() * 2 - 1) * 50;
      }
    }
    
    // 更新几何体
    this.snowflakes.geometry.attributes.position.needsUpdate = true;
  }
}
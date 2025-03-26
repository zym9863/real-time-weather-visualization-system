import * as THREE from 'three';

export class CloudEffect {
  constructor(scene) {
    this.scene = scene;
    this.clouds = [];
    this.isEnabled = false;
    this.cloudDensity = 0.5;
    this.isLowClouds = false;
    this.time = 0;
  }
  
  /**
   * 启用云效果
   * @param {number} density - 云的密度 (0.0 - 1.0)
   * @param {boolean} isLowClouds - 是否为低云/雾
   */
  enable(density = 0.5, isLowClouds = false) {
    // 如果已经启用，先禁用再重新创建
    if (this.isEnabled) {
      this.disable();
    }
    
    this.cloudDensity = Math.max(0.1, Math.min(1.0, density));
    this.isLowClouds = isLowClouds;
    
    // 创建云层
    this.createClouds();
    
    this.isEnabled = true;
  }
  
  /**
   * 禁用云效果
   */
  disable() {
    // 移除所有云
    for (const cloud of this.clouds) {
      this.scene.remove(cloud);
      cloud.geometry.dispose();
      cloud.material.dispose();
    }
    
    this.clouds = [];
    this.isEnabled = false;
  }
  
  /**
   * 创建云层
   */
  createClouds() {
    // 云的数量基于密度
    const cloudCount = Math.floor(20 * this.cloudDensity);
    
    // 创建云层纹理
    const cloudTexture = this.createCloudTexture();
    
    // 确定云层高度
    const cloudHeight = this.isLowClouds ? 5 : 30;
    
    // 创建多个云
    for (let i = 0; i < cloudCount; i++) {
      // 创建云的平面
      const size = 10 + Math.random() * 30;
      const cloudGeometry = new THREE.PlaneGeometry(size, size);
      
      // 创建云的材质
      const cloudMaterial = new THREE.MeshStandardMaterial({
        map: cloudTexture,
        transparent: true,
        opacity: 0.6 + Math.random() * 0.3,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      
      // 创建云网格
      const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
      
      // 随机位置
      cloud.position.set(
        (Math.random() * 2 - 1) * 50,
        cloudHeight + Math.random() * 10,
        (Math.random() * 2 - 1) * 50
      );
      
      // 随机旋转
      cloud.rotation.x = Math.PI / 2; // 水平放置
      cloud.rotation.z = Math.random() * Math.PI * 2;
      
      // 存储云的移动速度
      cloud.userData.speed = 0.01 + Math.random() * 0.02;
      cloud.userData.direction = Math.random() * Math.PI * 2;
      
      // 添加到场景和数组
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }
  }
  
  /**
   * 创建云纹理
   * @returns {THREE.Texture} - 云纹理
   */
  createCloudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    
    const context = canvas.getContext('2d');
    
    // 绘制云的形状
    context.fillStyle = 'white';
    context.beginPath();
    
    // 创建不规则的云形状
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 3;
    
    // 绘制多个重叠的圆形来创建云的形状
    for (let i = 0; i < 8; i++) {
      const angle = Math.PI * 2 * (i / 8);
      const x = centerX + Math.cos(angle) * radius * 0.5;
      const y = centerY + Math.sin(angle) * radius * 0.5;
      const size = radius * (0.7 + Math.random() * 0.3);
      
      context.moveTo(x + size, y);
      context.arc(x, y, size, 0, Math.PI * 2);
    }
    
    context.fill();
    
    // 添加一些模糊效果
    context.filter = 'blur(8px)';
    context.globalCompositeOperation = 'source-over';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
  }
  
  /**
   * 更新云的位置
   */
  update() {
    if (!this.isEnabled || this.clouds.length === 0) return;
    
    this.time += 0.01;
    
    // 更新每朵云的位置
    for (const cloud of this.clouds) {
      // 云的漂浮移动
      const speed = cloud.userData.speed;
      const direction = cloud.userData.direction;
      
      cloud.position.x += Math.cos(direction) * speed;
      cloud.position.z += Math.sin(direction) * speed;
      
      // 如果云飘出边界，从另一侧重新进入
      if (cloud.position.x > 60) cloud.position.x = -60;
      if (cloud.position.x < -60) cloud.position.x = 60;
      if (cloud.position.z > 60) cloud.position.z = -60;
      if (cloud.position.z < -60) cloud.position.z = 60;
      
      // 轻微的上下浮动
      cloud.position.y += Math.sin(this.time * 0.5 + direction) * 0.01;
    }
  }
}
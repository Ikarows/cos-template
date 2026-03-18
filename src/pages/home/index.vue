<template>
  <div class="simulator-container">
    <!-- 动态背景 -->
    <div class="background-animation">
      <div class="gradient-orb orb-1"></div>
      <div class="gradient-orb orb-2"></div>
      <div class="gradient-orb orb-3"></div>
    </div>

    <!-- 主标题区域 -->
    <div class="header-section">
      <div class="title-container">
        <div class="title-icon">⌚</div>
        <div class="title-content">
          <h1 class="main-title">智能手环模拟器</h1>
          <p class="subtitle">实时监测 · 健康守护 · 数据同步</p>
        </div>
      </div>

      <!-- 设备状态卡片 -->
      <div class="device-status-card" :class="{ connected: isDeviceActive }">
        <div class="status-header">
          <div class="status-indicator">
            <div class="status-pulse"></div>
            <span class="status-text">{{ isDeviceActive ? '已连接' : '未连接' }}</span>
          </div>
          <button class="connect-toggle" @click="toggleDevice">
            <span class="toggle-slider" :class="{ active: isDeviceActive }"></span>
          </button>
        </div>
        <div class="device-info">
          <div class="info-item">
            <span class="info-label">设备型号</span>
            <span class="info-value">HealthBand Pro</span>
          </div>
          <div class="info-item">
            <span class="info-label">信号强度</span>
            <div class="signal-bars">
              <div class="bar" :class="{ active: isDeviceActive }"></div>
              <div class="bar" :class="{ active: isDeviceActive }"></div>
              <div class="bar" :class="{ active: isDeviceActive }"></div>
              <div class="bar" :class="{ active: isDeviceActive }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 实时监测面板 -->
      <div class="monitoring-section">
        <div class="section-header">
          <h2 class="section-title">实时生命体征</h2>
          <div class="real-time-indicator">
            <div class="live-dot"></div>
            <span>数据实时更新中</span>
          </div>
        </div>

        <!-- 生命体征卡片网格 -->
        <div class="vital-cards-grid">
          <!-- 心率卡片 -->
          <div class="vital-card heart-rate">
            <div class="card-icon">💓</div>
            <div class="card-content">
              <div class="vital-value" :class="heartRateClass">{{ animatedValues.heart_rate }}</div>
              <div class="vital-unit">bpm</div>
              <div class="vital-label">心率</div>
            </div>
            <div class="mini-chart heart-rate-chart">
              <div
                v-for="(value, index) in heartRateHistory"
                :key="index"
                class="chart-bar"
                :style="{ height: `${value / 2}px` }"
              ></div>
            </div>
          </div>

          <!-- 血压卡片 -->
          <div class="vital-card blood-pressure">
            <div class="card-icon">💉</div>
            <div class="card-content">
              <div class="bp-values">
                <div class="bp-value">
                  <span class="vital-value">{{ animatedValues.high_bp }}</span>
                  <span class="vital-unit">/</span>
                  <span class="vital-value">{{ animatedValues.low_bp }}</span>
                </div>
              </div>
              <div class="vital-unit">mmHg</div>
              <div class="vital-label">血压</div>
            </div>
          </div>

          <!-- 血氧卡片 -->
          <div class="vital-card blood-oxygen">
            <div class="card-icon">💨</div>
            <div class="card-content">
              <div class="vital-value" :class="bloodOxygenClass">{{ animatedValues.blood_oxygen }}</div>
              <div class="vital-unit">%</div>
              <div class="vital-label">血氧</div>
            </div>
            <div class="mini-chart blood-oxygen-chart">
              <div
                v-for="(value, index) in bloodOxygenHistory"
                :key="index"
                class="chart-bar"
                :style="{ height: `${(value - 70) * 2}px` }"
              ></div>
            </div>
          </div>

          <!-- 体温卡片 -->
          <div class="vital-card temperature">
            <div class="card-icon">🌡️</div>
            <div class="card-content">
              <div class="vital-value" :class="temperatureClass">{{ animatedValues.body_temp }}</div>
              <div class="vital-unit">°C</div>
              <div class="vital-label">体温</div>
            </div>
          </div>

          <!-- 步数卡片 -->
          <div class="vital-card steps">
            <div class="card-icon">🚶</div>
            <div class="card-content">
              <div class="vital-value">{{ animatedValues.totalSteps }}</div>
              <div class="vital-unit">步</div>
              <div class="vital-label">今日步数</div>
            </div>
          </div>

          <!-- 电池电量卡片 -->
          <div class="vital-card battery">
            <div class="card-icon">🔋</div>
            <div class="card-content">
              <div class="vital-value">{{ batteryPercentage }}%</div>
              <div class="vital-unit">电压 {{ animatedValues.battery_voltage }}V</div>
              <div class="vital-label">电池电量</div>
            </div>
            <div class="battery-bar">
              <div class="battery-level" :style="{ width: batteryPercentage + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 参数设置面板 -->
      <div class="simulator-card">
        <div class="card-header">
          <h3 class="card-title">参数设置</h3>
        </div>

        <div class="parameters-grid">
          <!-- 生命体征参数 -->
          <div class="param-section">
            <h4>生命体征</h4>
            <div class="param-group">
              <div class="param-item">
                <label>最低血压 (mmHg)</label>
                <input
                  v-model.number="params.low_bp"
                  type="number"
                  min="75"
                  max="160"
                  class="param-input"
                  @blur="validateMinBloodPressure"
                />
              </div>
              <div class="param-item">
                <label>最高血压 (mmHg)</label>
                <input
                  v-model.number="params.high_bp"
                  type="number"
                  min="75"
                  max="160"
                  class="param-input"
                  @blur="validateMaxBloodPressure"
                />
              </div>
              <div class="param-item">
                <label>腕温度 (°C)</label>
                <input
                  v-model.number="params.wrist_temp"
                  type="number"
                  min="31"
                  max="42"
                  step="0.1"
                  class="param-input"
                  @blur="validateWristTemperature"
                />
              </div>
              <div class="param-item">
                <label>体温 (°C)</label>
                <input
                  v-model.number="params.body_temp"
                  type="number"
                  min="35"
                  max="42"
                  step="0.1"
                  class="param-input"
                  @blur="validateBodyTemperature"
                />
              </div>
              <div class="param-item">
                <label>心率 (bpm)</label>
                <input
                  v-model.number="params.heart_rate"
                  type="number"
                  min="45"
                  max="225"
                  class="param-input"
                  @blur="validateHeartRate"
                />
              </div>
              <div class="param-item">
                <label>血氧 (%)</label>
                <input
                  v-model.number="params.blood_oxygen"
                  type="number"
                  min="80"
                  max="100"
                  class="param-input"
                  @blur="validateBloodOxygen"
                />
              </div>
            </div>
          </div>

          <!-- 设备状态参数 -->
          <div class="param-section">
            <h4>设备状态</h4>
            <div class="param-group">
              <div class="param-item">
                <label>报警标志位</label>
                <select v-model="params.alarm_flag" class="param-input" disabled>
                  <option value="0">无报警</option>
                  <option value="1">心率异常</option>
                  <option value="2">低电量</option>
                  <!-- <option value="2">血压异常</option>
                  <option value="3">血氧异常</option>
                  <option value="4">温度异常</option> -->
                </select>
              </div>
              <div class="param-item">
                <label>电池电压 (V)</label>
                <input
                  v-model.number="params.battery_voltage"
                  type="number"
                  min="3"
                  max="4.2"
                  step="0.01"
                  class="param-input"
                  @blur="validateBatteryVoltage"
                />
              </div>
              <div class="param-item">
                <label>是否佩戴</label>
                <select v-model="params.worn" class="param-input">
                  <option :value="1">已佩戴</option>
                  <option :value="0">未佩戴</option>
                </select>
              </div>
              <div class="param-item">
                <label>流水号</label>
                <input
                  v-model.number="params.serial_number"
                  type="number"
                  min="0"
                  max="255"
                  class="param-input"
                  @blur="validateSequenceNumber"
                />
              </div>
            </div>
          </div>

          <!-- 运动数据 -->
          <div class="param-section">
            <h4>运动数据</h4>
            <div class="param-group">
              <div class="param-item">
                <label>步数 (MSB)</label>
                <input
                  v-model.number="params.stepCountMSB"
                  type="number"
                  min="0"
                  max="65535"
                  class="param-input"
                  @blur="validateStepCountMSB"
                />
              </div>
              <div class="param-item">
                <label>步数 (LSB)</label>
                <input
                  v-model.number="params.stepCountLSB"
                  type="number"
                  min="0"
                  max="65535"
                  class="param-input"
                  @blur="validateStepCountLSB"
                />
              </div>
              <div class="param-item total-steps">
                <label>总步数</label>
                <div class="total-value">{{ totalSteps }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="action-buttons">
          <button class="btn btn-primary" @click="sendData">发送数据</button>
          <button class="btn btn-secondary" @click="randomizeData">随机生成</button>
          <button class="btn btn-danger" @click="resetData">重置参数</button>
        </div>
      </div>

      <!-- 数据预览 -->
      <div v-if="lastSentData" class="data-preview-panel">
        <div class="preview-header">
          <h3 class="preview-title">最后发送的数据</h3>
          <button class="close-preview" @click="lastSentData = null">×</button>
        </div>
        <div class="data-timestamp">{{ lastSentTime }}</div>
        <pre class="data-json">{{ JSON.stringify(lastSentData, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
  import { healthData } from '@/api'

  interface DeviceParams {
    low_bp: number
    high_bp: number
    wrist_temp: number
    body_temp: number
    heart_rate: number
    blood_oxygen: number
    alarm_flag: string
    battery_voltage: number
    stepCountMSB: number
    stepCountLSB: number
    worn: number
    serial_number: number
    step_count?: number // 总步数，用于API传输
  }

  // 设备状态
  const isDeviceActive = ref(true)
  const lastSentData = ref<DeviceParams | null>(null)
  const lastSentTime = ref('')

  // 参数数据
  const params = ref<DeviceParams>({
    low_bp: 80,
    high_bp: 120,
    wrist_temp: 32.5,
    body_temp: 36.5,
    heart_rate: 75,
    blood_oxygen: 98,
    alarm_flag: '0',
    battery_voltage: 3.7,
    stepCountMSB: 0,
    stepCountLSB: 100,
    worn: 1,
    serial_number: 1
  })

  // 动画数值，用于平滑过渡
  const animatedValues = ref({
    heart_rate: 75,
    blood_oxygen: 98,
    body_temp: 36.5,
    wrist_temp: 32.5,
    low_bp: 80,
    high_bp: 120,
    battery_voltage: 3.7,
    totalSteps: 100
  })

  // 数据历史记录，用于迷你图表
  const heartRateHistory = ref<number[]>(Array(20).fill(75))
  const bloodOxygenHistory = ref<number[]>(Array(20).fill(98))

  // 定时器引用
  let animationTimer: number | null = null
  let dataUpdateTimer: number | null = null

  // 计算属性
  const totalSteps = computed(() => {
    return (params.value.stepCountMSB << 8) | params.value.stepCountLSB
  })

  const batteryPercentage = computed(() => {
    // 将2.5V-4.2V映射到0-100%
    return Math.round(((params.value.battery_voltage - 2.5) / (4.2 - 2.5)) * 100)
  })

  // 监听心率和电池电压变化，动态更新报警标志位
  watch(
    [() => params.value.heart_rate, () => params.value.battery_voltage],
    ([newHeartRate, newBatteryVoltage]) => {
      // 优先检查心率异常 (心率<60或>150)
      if (newHeartRate < 60 || newHeartRate > 150) {
        params.value.alarm_flag = '1'
      }
      // 然后检查低电量 (电池电压<3.5V)
      else if (newBatteryVoltage < 3.5) {
        params.value.alarm_flag = '2'
      }
      // 否则无报警
      else {
        params.value.alarm_flag = '0'
      }
    },
    { immediate: true }
  )

  // 健康状态类
  const heartRateClass = computed(() => {
    const hr = params.value.heart_rate
    if (hr < 60 || hr > 150) return 'abnormal'
    return 'normal'
  })

  const bloodOxygenClass = computed(() => {
    const spo2 = params.value.blood_oxygen
    if (spo2 < 95) return 'abnormal'
    return 'normal'
  })

  const temperatureClass = computed(() => {
    const temp = params.value.body_temp
    if (temp < 36 || temp > 37.5) return 'abnormal'
    return 'normal'
  })

  // 方法
  const toggleDevice = () => {
    isDeviceActive.value = !isDeviceActive.value
    if (isDeviceActive.value) {
      startDataUpdates()
    } else {
      stopDataUpdates()
    }
  }

  const sendData = () => {
    if (!isDeviceActive.value) {
      alert('请先连接设备')
      return
    }

    lastSentData.value = { ...params.value, step_count: totalSteps.value }
    lastSentTime.value = new Date().toLocaleString()

    // 提交数据
    healthData(lastSentData.value)
      .then((res) => {
        console.log(res)
        // 添加发送成功提示
        console.log('数据发送成功！')
      })
      .catch((error) => {
        console.error('发送数据失败:', error)
        console.log('数据发送失败，请重试')
      })
    console.log('发送数据:', lastSentData.value)
  }

  const randomizeData = () => {
    // 使用安全的toFixed调用
    const safeRandomFloat = (min: number, max: number, decimals = 1): number => {
      const randomNum = Math.random() * (max - min) + min
      return Number(randomNum.toFixed(decimals))
    }

    // 生成符合验证范围的随机参数
    const minBP = Math.floor(Math.random() * 85) + 75 // 75-160，符合验证范围
    const maxBP = Math.floor(Math.random() * (160 - minBP + 1)) + minBP // 确保maxBP >= minBP且<=160

    // 生成符合真实人类活动范围的每日步数 (2000-30000步)
    // 使用正态分布使步数更接近真实情况（大多数人在5000-15000步之间）
    let dailySteps: number
    if (Math.random() < 0.1) {
      // 10%的概率为久坐少动：2000-5000步
      dailySteps = Math.floor(Math.random() * 3001) + 2000
    } else if (Math.random() < 0.6) {
      // 60%的概率为一般活动：5000-15000步
      dailySteps = Math.floor(Math.random() * 10001) + 5000
    } else if (Math.random() < 0.85) {
      // 25%的概率为活跃：15000-25000步
      dailySteps = Math.floor(Math.random() * 10001) + 15000
    } else {
      // 5%的概率为非常活跃：25000-30000步
      dailySteps = Math.floor(Math.random() * 5001) + 25000
    }

    // 将总步数拆分为MSB和LSB
    const stepCountMSB = (dailySteps >> 8) & 0xff
    const stepCountLSB = dailySteps & 0xff

    params.value = {
      low_bp: minBP,
      high_bp: maxBP,
      wrist_temp: safeRandomFloat(31, 42), // 31-42，符合验证范围
      body_temp: safeRandomFloat(35, 42), // 35-42，符合验证范围
      heart_rate: Math.floor(Math.random() * 181) + 45, // 45-225
      blood_oxygen: Math.floor(Math.random() * 20) + 80, // 80-100
      // 报警标志位由watch监听自动设置，不手动设置
      alarm_flag: '0',
      battery_voltage: safeRandomFloat(3.0, 4.2, 2), // 电池电压保留2位小数，符合显示要求
      stepCountMSB: stepCountMSB,
      stepCountLSB: stepCountLSB,
      worn: Math.random() > 0.3 ? 1 : 0,
      serial_number: (params.value.serial_number + 1) % 256 // 0-255
    }

    // 立即同步动画值，避免显示差异
    animatedValues.value = {
      ...animatedValues.value,
      heart_rate: params.value.heart_rate,
      blood_oxygen: params.value.blood_oxygen,
      body_temp: params.value.body_temp,
      wrist_temp: params.value.wrist_temp,
      low_bp: params.value.low_bp,
      high_bp: params.value.high_bp,
      battery_voltage: params.value.battery_voltage,
      totalSteps: totalSteps.value
    }
  }

  const resetData = () => {
    params.value = {
      low_bp: 80,
      high_bp: 120,
      wrist_temp: 32.5,
      body_temp: 36.5,
      heart_rate: 75,
      blood_oxygen: 98,
      alarm_flag: '0',
      battery_voltage: 3.7,
      stepCountMSB: 0,
      stepCountLSB: 100,
      worn: 1,
      serial_number: 1
    }
    heartRateHistory.value = Array(20).fill(75)
    bloodOxygenHistory.value = Array(20).fill(98)
  }

  // 启动数据更新定时器
  const startDataUpdates = () => {
    // 停止可能存在的定时器
    stopDataUpdates()

    // 启动数值动画定时器
    animationTimer = window.setInterval(() => {
      // 平滑更新动画数值
      // 使用工具函数确保在有效数字上调用toFixed
      const safeToFixed = (value: any, digits = 1): number => {
        const num = Number(value)
        return Number(isNaN(num) ? 0 : num.toFixed(digits))
      }

      // 更新每个动画数值
      // 提高平滑系数以减少显示误差
      const smoothingFactor = 0.5 // 增加到0.5以更快接近目标值

      // 心率和血氧应该显示为整数
      animatedValues.value.heart_rate = safeToFixed(
        animatedValues.value.heart_rate + (params.value.heart_rate - animatedValues.value.heart_rate) * smoothingFactor,
        0 // 心率保留0位小数
      )
      animatedValues.value.blood_oxygen = safeToFixed(
        animatedValues.value.blood_oxygen +
          (params.value.blood_oxygen - animatedValues.value.blood_oxygen) * smoothingFactor,
        0 // 血氧保留0位小数
      )
      // 体温和腕温度保留1位小数
      animatedValues.value.body_temp = safeToFixed(
        animatedValues.value.body_temp + (params.value.body_temp - animatedValues.value.body_temp) * smoothingFactor,
        1 // 体温保留1位小数
      )
      animatedValues.value.wrist_temp = safeToFixed(
        animatedValues.value.wrist_temp + (params.value.wrist_temp - animatedValues.value.wrist_temp) * smoothingFactor,
        1 // 腕温度保留1位小数
      )
      // 血压显示为整数
      animatedValues.value.low_bp = safeToFixed(
        animatedValues.value.low_bp + (params.value.low_bp - animatedValues.value.low_bp) * smoothingFactor,
        0 // 血压保留0位小数
      )
      animatedValues.value.high_bp = safeToFixed(
        animatedValues.value.high_bp + (params.value.high_bp - animatedValues.value.high_bp) * smoothingFactor,
        0 // 血压保留0位小数
      )
      animatedValues.value.battery_voltage = safeToFixed(
        animatedValues.value.battery_voltage +
          (params.value.battery_voltage - animatedValues.value.battery_voltage) * smoothingFactor,
        2 // 电池电压保留2位小数
      )

      // 当差值很小时，直接设置为目标值以消除误差
      const minDifference = 0.01
      Object.keys(animatedValues.value).forEach((key) => {
        if (key in params.value) {
          const typedKey = key as keyof typeof animatedValues.value
          const paramValue = params.value[key as keyof typeof params.value]
          const animatedValue = animatedValues.value[typedKey]

          // 确保两个值都是数字类型
          if (typeof paramValue === 'number' && typeof animatedValue === 'number') {
            if (Math.abs(paramValue - animatedValue) < minDifference) {
              animatedValues.value[typedKey] = paramValue
            }
          }
        }
      })
      animatedValues.value.totalSteps = totalSteps.value
    }, 16) // 约60fps

    // 启动数据历史更新定时器
    dataUpdateTimer = window.setInterval(() => {
      if (isDeviceActive.value) {
        // 更新心率历史数据
        heartRateHistory.value.shift()
        // 添加一些微小的随机波动，模拟真实数据
        const hrVariation = params.value.heart_rate + Math.random() * 4 - 2
        heartRateHistory.value.push(Math.max(45, Math.min(225, hrVariation)))

        // 更新血氧历史数据
        bloodOxygenHistory.value.shift()
        const spo2Variation = params.value.blood_oxygen + Math.random() * 1 - 0.5
        bloodOxygenHistory.value.push(Math.max(70, Math.min(100, spo2Variation)))

        // 小概率增加步数
        /*if (Math.random() > 0.7 && params.value.worn) {
          params.value.stepCountLSB += 1
          if (params.value.stepCountLSB > 255) {
            params.value.stepCountLSB = 0
            params.value.stepCountMSB += 1
          }
        }*/
      }
    }, 1000) // 每秒更新
  }

  // 停止数据更新定时器
  const stopDataUpdates = () => {
    if (animationTimer) {
      clearInterval(animationTimer)
      animationTimer = null
    }
    if (dataUpdateTimer) {
      clearInterval(dataUpdateTimer)
      dataUpdateTimer = null
    }
  }

  // 验证参数范围的函数
  const validateParam = (value: number | undefined, min: number, max: number): number => {
    if (value === undefined) return min
    return Math.max(min, Math.min(max, value))
  }

  // 定义所有参数的验证函数
  const validateMinBloodPressure = () => {
    params.value.low_bp = validateParam(params.value.low_bp, 75, 160)
    // 确保最高血压不低于最低血压
    params.value.high_bp = Math.max(params.value.high_bp, params.value.low_bp)
  }

  const validateMaxBloodPressure = () => {
    params.value.high_bp = validateParam(params.value.high_bp, 75, 160)
    // 确保最低血压不高于最高血压
    params.value.low_bp = Math.min(params.value.low_bp, params.value.high_bp)
  }

  const validateWristTemperature = () => {
    params.value.wrist_temp = validateParam(params.value.wrist_temp, 31, 42)
  }

  const validateBodyTemperature = () => {
    params.value.body_temp = validateParam(params.value.body_temp, 35, 42)
  }

  const validateHeartRate = () => {
    params.value.heart_rate = validateParam(params.value.heart_rate, 45, 225)
  }

  const validateBloodOxygen = () => {
    params.value.blood_oxygen = validateParam(params.value.blood_oxygen, 80, 100)
  }

  const validateBatteryVoltage = () => {
    params.value.battery_voltage = validateParam(params.value.battery_voltage, 3.0, 4.2)
  }

  const validateStepCountMSB = () => {
    params.value.stepCountMSB = validateParam(params.value.stepCountMSB, 0, 65535)
  }

  const validateStepCountLSB = () => {
    params.value.stepCountLSB = validateParam(params.value.stepCountLSB, 0, 65535)
  }

  const validateSequenceNumber = () => {
    params.value.serial_number = validateParam(params.value.serial_number, 0, 255)
  }

  // 监听参数变化，平滑更新显示值
  watch(
    () => params.value,
    (newParams, oldParams) => {
      // 当params中的值变化时，平滑更新对应的animatedValues
      Object.keys(newParams).forEach((key) => {
        if (key in animatedValues.value) {
          const typedKey = key as keyof typeof animatedValues.value
          const newValue = newParams[key as keyof typeof newParams]
          const animatedValue = animatedValues.value[typedKey]

          // 确保两个值都是数字类型
          if (typeof newValue === 'number' && typeof animatedValue === 'number') {
            // 立即应用较大的变化，确保参数修改时能看到实时联动效果
            const changeAmount = Math.abs(newValue - animatedValue)
            if (changeAmount > 0) {
              // 调整平滑过渡系数，使变化更及时可见
              animatedValues.value[typedKey] = animatedValue + (newValue - animatedValue) * 0.5
            }
          }
        }
      })
    },
    { deep: true }
  )

  onMounted(() => {
    // 初始化动画值
    animatedValues.value = {
      heart_rate: params.value.heart_rate,
      blood_oxygen: params.value.blood_oxygen,
      body_temp: params.value.body_temp,
      wrist_temp: params.value.wrist_temp,
      low_bp: params.value.low_bp,
      high_bp: params.value.high_bp,
      battery_voltage: params.value.battery_voltage,
      totalSteps: totalSteps.value
    }

    // 默认启动动画
    startDataUpdates()
  })

  onUnmounted(() => {
    stopDataUpdates()
  })
</script>

<style lang="scss" scoped>
  /* 全局容器样式 */
  .simulator-container {
    max-width: 1600px;
    margin: 0 auto;
    padding: 30px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    position: relative;
    overflow: hidden;
  }

  /* 动态背景 */
  .background-animation {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
  }

  .gradient-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.3;
    animation: float 20s ease-in-out infinite;
  }

  .orb-1 {
    width: 300px;
    height: 300px;
    background: linear-gradient(45deg, #667eea, #764ba2);
    top: 10%;
    left: 10%;
    animation-delay: 0s;
  }

  .orb-2 {
    width: 200px;
    height: 200px;
    background: linear-gradient(45deg, #f093fb, #f5576c);
    top: 60%;
    right: 15%;
    animation-delay: -7s;
  }

  .orb-3 {
    width: 250px;
    height: 250px;
    background: linear-gradient(45deg, #4facfe, #00f2fe);
    bottom: 20%;
    left: 30%;
    animation-delay: -14s;
  }

  @keyframes float {
    0%,
    100% {
      transform: translate(0, 0) scale(1);
    }
    33% {
      transform: translate(30px, -30px) scale(1.1);
    }
    66% {
      transform: translate(-20px, 20px) scale(0.9);
    }
  }

  /* 头部区域 */
  .header-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 30px;
    gap: 20px;
    position: relative;
    z-index: 1;
  }

  .title-container {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  .title-icon {
    font-size: 2.3rem;
    animation: pulse 2s infinite;
  }

  .main-title {
    font-size: 1.3rem;
    font-weight: 700;
    background: linear-gradient(45deg, #fff, #f0f0f0);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin: 0;
  }

  .subtitle {
    font-size: 0.6rem;
    color: rgba(255, 255, 255, 0.8);
    margin: 5px 0 0 0;
    font-weight: 300;
  }

  /* 设备状态卡片 */
  .device-status-card {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 15px;
    transition: all 0.3s ease;
    min-width: 160px;
  }

  .device-status-card.connected {
    background: rgba(16, 185, 129, 0.2);
    border-color: rgba(16, 185, 129, 0.4);
  }

  .status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .status-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .status-pulse {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ef4444;
    position: relative;
    animation: pulse 2s infinite;
  }

  .device-status-card.connected .status-pulse {
    background: #10b981;
  }

  .status-pulse::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: inherit;
    opacity: 0.3;
    animation: pulse-ring 2s infinite;
  }

  @keyframes pulse-ring {
    0% {
      transform: translate(-50%, -50%) scale(1);
      opacity: 0.5;
    }
    100% {
      transform: translate(-50%, -50%) scale(2);
      opacity: 0;
    }
  }

  .status-text {
    color: white;
    font-weight: 500;
    font-size: 0.65rem;
  }

  .connect-toggle {
    width: 42px;
    height: 21px;
    background: rgba(255, 255, 255, 0.2);
    border: 1.5px solid rgba(255, 255, 255, 0.3);
    border-radius: 21px;
    position: relative;
    cursor: pointer;
    transition: all 0.3s;
  }

  .connect-toggle:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  .toggle-slider {
    position: absolute;
    top: 2.5px;
    left: 1.5px;
    width: 14px;
    height: 14px;
    background: white;
    border-radius: 50%;
    transition: all 0.3s;
  }

  .toggle-slider.active {
    left: calc(100% - 15.5px);
    background: #10b981;
  }

  .device-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .info-label {
    font-size: 0.55rem;
    color: rgba(255, 255, 255, 0.6);
  }

  .info-value {
    color: white;
    font-weight: 500;
    font-size: 0.4rem;
    margin-left: 0.2rem;
  }

  .signal-bars {
    display: flex;
    gap: 3px;
    align-items: flex-end;
  }

  .bar {
    width: 4px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 2px;
    transition: all 0.3s;
  }

  .bar:nth-child(1) {
    height: 8px;
  }
  .bar:nth-child(2) {
    height: 12px;
  }
  .bar:nth-child(3) {
    height: 16px;
  }
  .bar:nth-child(4) {
    height: 20px;
  }

  .bar.active {
    background: #10b981;
    animation: signal-wave 1.5s ease-in-out infinite;
  }

  .bar:nth-child(1).active {
    animation-delay: 0s;
  }
  .bar:nth-child(2).active {
    animation-delay: 0.2s;
  }
  .bar:nth-child(3).active {
    animation-delay: 0.4s;
  }
  .bar:nth-child(4).active {
    animation-delay: 0.6s;
  }

  @keyframes signal-wave {
    0%,
    100% {
      transform: scaleY(1);
    }
    50% {
      transform: scaleY(0.7);
    }
  }

  /* 主要内容区域 */
  .main-content {
    display: flex;
    flex-direction: column;
    gap: 30px;
    position: relative;
    z-index: 1;
  }

  /* 监测面板 */
  .monitoring-section {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 18px;
    padding: 20px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
  }

  .section-title {
    color: white;
    font-size: 0.8rem;
    font-weight: 600;
    margin: 0;
  }

  .real-time-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.5rem;
  }

  .live-dot {
    width: 8px;
    height: 8px;
    background: #10b981;
    border-radius: 50%;
    animation: live-pulse 1.5s infinite;
  }

  @keyframes live-pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
    }
    70% {
      box-shadow: 0 0 0 10px rgba(16, 185, 129, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
    }
  }

  /* 生命体征卡片网格 */
  .vital-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
    gap: 10px;
  }

  .vital-card {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border-radius: 10px;
    padding: 12.5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7.5px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .vital-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2.5px;
    background: linear-gradient(90deg, #667eea, #764ba2);
  }

  .vital-card:hover {
    transform: translateY(-2.5px);
    box-shadow: 0 7.5px 17.5px rgba(0, 0, 0, 0.15);
  }

  .card-icon {
    font-size: 1.25rem;
    margin-bottom: 5px;
  }

  .card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    width: 100%;
  }

  .vital-value {
    font-size: 0.8rem;
    font-weight: bold;
    color: #1a202c;
    transition: color 0.3s;
  }

  .vital-value.abnormal {
    color: #ef4444;
    animation: warning-pulse 1s infinite;
  }

  @keyframes warning-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }

  .vital-unit {
    font-size: 0.5rem;
    color: #718096;
    margin-top: 5px;
  }

  .vital-label {
    font-size: 0.45rem;
    color: #a0aec0;
    margin-top: 5px;
  }

  .bp-values {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .bp-value {
    display: flex;
    align-items: baseline;
    gap: 2px;
  }

  /* 迷你图表 */
  .mini-chart {
    width: 100%;
    height: 40px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 2px;
    margin-top: 10px;
  }

  .chart-bar {
    flex: 1;
    background: linear-gradient(180deg, #667eea, #764ba2);
    border-radius: 3px 3px 0 0;
    transition: height 0.3s ease;
    min-height: 2px;
  }

  .heart-rate-chart .chart-bar {
    background: linear-gradient(180deg, #ef4444, #dc2626);
  }

  .blood-oxygen-chart .chart-bar {
    background: linear-gradient(180deg, #10b981, #059669);
  }

  /* 电池电量条 */
  .battery-bar {
    width: 100%;
    height: 8px;
    background: #e2e8f0;
    border-radius: 4px;
    overflow: hidden;
    margin-top: 10px;
  }

  .battery-level {
    height: 100%;
    background: linear-gradient(90deg, #10b981, #059669);
    border-radius: 4px;
    transition: width 0.5s ease;
  }

  /* 模拟器卡片 */
  .simulator-card {
    background: white;
    border-radius: 12px;
    padding: 18px;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.06);
    margin-bottom: 15px;
    position: relative;
    z-index: 1;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 1.5px solid #f0f0f0;
  }

  .card-title {
    color: #334155;
    font-size: 0.7rem;
    font-weight: 600;
    margin: 0;
  }

  /* 参数网格 */
  .parameters-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin-bottom: 15px;
  }

  .param-section {
    background: #f8fafc;
    padding: 10px;
    border-radius: 6px;
    border: 1px solid #e2e8f0;
  }

  .param-section h4 {
    color: #334155;
    margin-bottom: 8px;
    font-size: 0.55rem;
    font-weight: 600;
  }

  .param-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .param-item {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .param-item label {
    color: #64748b;
    font-size: 0.45rem;
    font-weight: 500;
  }

  .param-input {
    padding: 6px 8px;
    border: 2px solid #e2e8f0;
    border-radius: 4px;
    font-size: 0.55rem;
    transition: all 0.3s;
    background: white;
  }

  .param-input:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
  }

  .total-steps {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    padding: 8px;
    border-radius: 4px;
    margin-top: 6px;
  }

  .total-steps label {
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.45rem;
  }

  .total-value {
    font-size: 0.7rem;
    font-weight: bold;
  }

  /* 操作按钮 */
  .action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 20px;
  }

  .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    font-size: 0.6rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s;
    min-width: 100px;
    position: relative;
    overflow: hidden;
  }

  .btn::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    transform: translate(-50%, -50%);
    transition: all 0.6s ease;
  }

  .btn:active::before {
    width: 300px;
    height: 300px;
  }

  .btn-primary {
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
  }

  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
  }

  .btn-secondary {
    background: linear-gradient(135deg, #3b82f6, #2563eb);
    color: white;
  }

  .btn-secondary:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
  }

  .btn-danger {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    color: white;
  }

  .btn-danger:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(239, 68, 68, 0.3);
  }

  /* 数据预览面板 */
  .data-preview-panel {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    padding: 25px;
    margin-top: 20px;
    animation: slideIn 0.5s ease-out;
    position: relative;
    z-index: 1;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding-bottom: 15px;
    border-bottom: 2px solid #e2e8f0;
  }

  .preview-title {
    margin: 0;
    color: #2d3748;
    font-size: 0.8rem;
  }

  .close-preview {
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    color: #a0aec0;
    transition: color 0.3s;
    padding: 5px;
    border-radius: 50%;
  }

  .close-preview:hover {
    color: #e53e3e;
    background: rgba(229, 62, 62, 0.1);
  }

  .data-timestamp {
    color: #718096;
    font-size: 0.8rem;
    margin-bottom: 15px;
  }

  .data-json {
    background: #1a202c;
    color: #e2e8f0;
    padding: 20px;
    border-radius: 10px;
    font-family: 'Courier New', monospace;
    font-size: 0.85rem;
    line-height: 1.5;
    overflow-x: auto;
    margin: 0;
  }

  /* 响应式设计 */
  @media (max-width: 1200px) {
    .vital-cards-grid {
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    }

    .parameters-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 768px) {
    .simulator-container {
      padding: 20px;
    }

    .header-section {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .main-title {
      font-size: 1.5rem;
    }

    .device-status-card {
      width: 100%;
      max-width: 300px;
    }

    .vital-cards-grid {
      grid-template-columns: 1fr;
    }

    .parameters-grid {
      grid-template-columns: 1fr;
    }

    .action-buttons {
      flex-direction: column;
    }

    .btn {
      width: 100%;
    }

    .monitoring-section,
    .simulator-card,
    .data-preview-panel {
      padding: 20px;
    }
  }
</style>

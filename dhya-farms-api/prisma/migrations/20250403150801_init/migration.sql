-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "tenantId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farm" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Farm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pond" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pond_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Device" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "location" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pondId" TEXT,
    "userId" TEXT,
    "firmwareVersion" TEXT,
    "lastSyncedAt" TIMESTAMP(3),

    CONSTRAINT "Device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AQISLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "pondId" TEXT NOT NULL,
    "do_mg_l" DOUBLE PRECISION NOT NULL,
    "temp_c" DOUBLE PRECISION NOT NULL,
    "ph" DOUBLE PRECISION NOT NULL,
    "ammonia" DOUBLE PRECISION NOT NULL,
    "nitrite" DOUBLE PRECISION NOT NULL,
    "nitrate" DOUBLE PRECISION NOT NULL,
    "salinity" DOUBLE PRECISION NOT NULL,
    "turbidity" DOUBLE PRECISION NOT NULL,
    "tds" DOUBLE PRECISION NOT NULL,
    "orp" DOUBLE PRECISION NOT NULL,
    "chlorine" DOUBLE PRECISION NOT NULL,
    "water_level" DOUBLE PRECISION NOT NULL,
    "battery_level" INTEGER NOT NULL,
    "signal_strength" INTEGER NOT NULL,
    "location_coordinates" JSONB NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AQISLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeatherLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "farmId" TEXT NOT NULL,
    "air_temp_c" DOUBLE PRECISION NOT NULL,
    "humidity_percent" DOUBLE PRECISION NOT NULL,
    "wind_speed_mps" DOUBLE PRECISION NOT NULL,
    "wind_direction_deg" DOUBLE PRECISION NOT NULL,
    "solar_rotation_deg" DOUBLE PRECISION NOT NULL,
    "uvi_index" INTEGER NOT NULL,
    "light_intensity_lux" DOUBLE PRECISION NOT NULL,
    "baro_pressure_hpa" DOUBLE PRECISION NOT NULL,
    "rainfall_mm" DOUBLE PRECISION NOT NULL,
    "battery_level" INTEGER NOT NULL,
    "signal_strength" INTEGER NOT NULL,
    "location_coordinates" JSONB NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeatherLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DroneSensorLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "pondId" TEXT NOT NULL,
    "depth_m" DOUBLE PRECISION NOT NULL,
    "speed_mps" DOUBLE PRECISION NOT NULL,
    "temperature_c" DOUBLE PRECISION NOT NULL,
    "battery_level" INTEGER NOT NULL,
    "signal_strength_lora" INTEGER NOT NULL,
    "imu_heading" DOUBLE PRECISION NOT NULL,
    "imu_yaw" DOUBLE PRECISION NOT NULL,
    "imu_pitch" DOUBLE PRECISION NOT NULL,
    "imu_roll" DOUBLE PRECISION NOT NULL,
    "solar_voltage" DOUBLE PRECISION NOT NULL,
    "battery_voltage" DOUBLE PRECISION NOT NULL,
    "charge_percent" INTEGER NOT NULL,
    "video_type" TEXT NOT NULL,
    "rx_device" TEXT NOT NULL,
    "video_status" TEXT NOT NULL,
    "frame_id" TEXT NOT NULL,
    "firmware_buoy_version" TEXT NOT NULL,
    "firmware_drone_version" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DroneSensorLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DroneAIInsight" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "pondId" TEXT NOT NULL,
    "frame_id" TEXT NOT NULL,
    "snapshot_url" TEXT NOT NULL,
    "video_url" TEXT,
    "infrared_image_url" TEXT,
    "fish_count_estimate" INTEGER NOT NULL,
    "fish_size_min_cm" DOUBLE PRECISION NOT NULL,
    "fish_size_max_cm" DOUBLE PRECISION NOT NULL,
    "fish_size_avg_cm" DOUBLE PRECISION NOT NULL,
    "fish_health_anomalies_detected" BOOLEAN NOT NULL,
    "dead_fish_detected" BOOLEAN NOT NULL,
    "feed_leftover_detected" BOOLEAN NOT NULL,
    "algae_bloom_detected" BOOLEAN NOT NULL,
    "cage_net_damage_detected" BOOLEAN NOT NULL,
    "sludge_accumulation_level" TEXT NOT NULL,
    "sediment_clarity" TEXT NOT NULL,
    "water_visibility_depth_m" DOUBLE PRECISION NOT NULL,
    "model_version" TEXT NOT NULL,
    "processing_duration_ms" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "fish_health_confidence" DOUBLE PRECISION NOT NULL,
    "dead_fish_confidence" DOUBLE PRECISION NOT NULL,
    "net_damage_confidence" DOUBLE PRECISION NOT NULL,
    "bounding_boxes" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DroneAIInsight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnknownDeviceLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "deviceType" TEXT,
    "topic" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UnknownDeviceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LastSeen" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "lastSeen" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LastSeen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceMetric" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "messageCount" INTEGER NOT NULL,

    CONSTRAINT "DeviceMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawLog" (
    "id" SERIAL NOT NULL,
    "topic" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "rawPayload" JSONB NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RawLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceAlert" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hub" (
    "id" TEXT NOT NULL,
    "hubCode" TEXT NOT NULL,
    "apiKey" TEXT NOT NULL,
    "version" TEXT,
    "ipAddress" TEXT,
    "metadata" JSONB,
    "registered" BOOLEAN NOT NULL DEFAULT false,
    "lastHeartbeat" TIMESTAMP(3),
    "lastMetrics" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "farmId" TEXT NOT NULL,

    CONSTRAINT "Hub_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Device_deviceId_key" ON "Device"("deviceId");

-- CreateIndex
CREATE INDEX "AQISLog_deviceId_timestamp_idx" ON "AQISLog"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "WeatherLog_deviceId_timestamp_idx" ON "WeatherLog"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DroneSensorLog_deviceId_timestamp_idx" ON "DroneSensorLog"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DroneAIInsight_deviceId_timestamp_idx" ON "DroneAIInsight"("deviceId", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "LastSeen_deviceId_key" ON "LastSeen"("deviceId");

-- CreateIndex
CREATE INDEX "DeviceMetric_deviceId_timestamp_idx" ON "DeviceMetric"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DeviceAlert_deviceId_createdAt_idx" ON "DeviceAlert"("deviceId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Hub_hubCode_key" ON "Hub"("hubCode");

-- CreateIndex
CREATE UNIQUE INDEX "Hub_apiKey_key" ON "Hub"("apiKey");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Farm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farm" ADD CONSTRAINT "Farm_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pond" ADD CONSTRAINT "Pond_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_pondId_fkey" FOREIGN KEY ("pondId") REFERENCES "Pond"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AQISLog" ADD CONSTRAINT "AQISLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherLog" ADD CONSTRAINT "WeatherLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DroneSensorLog" ADD CONSTRAINT "DroneSensorLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DroneAIInsight" ADD CONSTRAINT "DroneAIInsight_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LastSeen" ADD CONSTRAINT "LastSeen_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceMetric" ADD CONSTRAINT "DeviceMetric_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hub" ADD CONSTRAINT "Hub_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

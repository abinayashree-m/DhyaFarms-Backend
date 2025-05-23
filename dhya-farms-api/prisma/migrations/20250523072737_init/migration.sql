-- CreateEnum
CREATE TYPE "Theme" AS ENUM ('DARK', 'LIGHT', 'AUTO');

-- CreateEnum
CREATE TYPE "DeviceState" AS ENUM ('INSTOCK', 'SOLD', 'ACTIVATED', 'DEACTIVATED', 'DEFECTIVE');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('info', 'success', 'warning', 'error', 'critical');

-- CreateEnum
CREATE TYPE "SupportStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "SupportSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateTable
CREATE TABLE "Tenent" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Tenent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserStatus" (
    "id" SERIAL NOT NULL,
    "statusType" TEXT NOT NULL,

    CONSTRAINT "UserStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Users" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "password" TEXT,
    "tenantId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "apiKey" TEXT,
    "status" TEXT,
    "preferLang" TEXT DEFAULT 'en',
    "theme" "Theme" DEFAULT 'AUTO',
    "emailNotify" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" TIMESTAMP(3),
    "latitude" TEXT,
    "longitude" TEXT,
    "location" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Otp" (
    "id" SERIAL NOT NULL,
    "phone" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Otp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRoles" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "UserRoles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAddress" (
    "id" SERIAL NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "latitude" TEXT,
    "longitude" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "UserAddress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farms" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "farmSize" TEXT NOT NULL,
    "farmType" TEXT NOT NULL,
    "waterSrc" TEXT NOT NULL,
    "location" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT,
    "pincode" TEXT,
    "latitude" TEXT,
    "longitude" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Farms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoleTypes" (
    "id" SERIAL NOT NULL,
    "roleType" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "RoleTypes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmTypes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "farmType" TEXT NOT NULL,

    CONSTRAINT "FarmTypes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmSizes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sizeType" TEXT NOT NULL,

    CONSTRAINT "FarmSizes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PondSizes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sizeType" TEXT NOT NULL,

    CONSTRAINT "PondSizes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaterSources" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "srcType" TEXT NOT NULL,

    CONSTRAINT "WaterSources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Species" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "speciesType" TEXT NOT NULL,

    CONSTRAINT "Species_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ponds" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "density" INTEGER NOT NULL DEFAULT 0,
    "species" TEXT NOT NULL,
    "lastFeed" TIMESTAMP(3),
    "avgWeight" DOUBLE PRECISION DEFAULT 0,
    "growthRate" DOUBLE PRECISION DEFAULT 0,
    "feedToday" DOUBLE PRECISION DEFAULT 0,
    "fcr" DOUBLE PRECISION DEFAULT 0,
    "daysInCycle" INTEGER DEFAULT 0,
    "totalStock" DOUBLE PRECISION DEFAULT 0,
    "do_mg_l" DOUBLE PRECISION DEFAULT 0,
    "temp_c" DOUBLE PRECISION DEFAULT 0,
    "ph" DOUBLE PRECISION DEFAULT 0,
    "ammonia" DOUBLE PRECISION DEFAULT 0,
    "nitrite" DOUBLE PRECISION DEFAULT 0,
    "nitrate" DOUBLE PRECISION DEFAULT 0,
    "salinity" DOUBLE PRECISION DEFAULT 0,
    "turbidity" DOUBLE PRECISION DEFAULT 0,
    "tds" DOUBLE PRECISION DEFAULT 0,
    "orp" DOUBLE PRECISION DEFAULT 0,
    "chlorine" DOUBLE PRECISION DEFAULT 0,
    "water_level" DOUBLE PRECISION DEFAULT 0,
    "farmId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Ponds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Device" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "location" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "state" "DeviceState" NOT NULL DEFAULT 'INSTOCK',
    "firmwareVersion" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "pondId" TEXT,
    "farmId" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceTypes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "DeviceTypes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FishLogs" (
    "id" SERIAL NOT NULL,
    "pondId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "species" TEXT NOT NULL,
    "feedToday" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fcr" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "daysInCycle" INTEGER NOT NULL DEFAULT 0,
    "totalStock" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avgWeight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FishLogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManualLogs" (
    "id" SERIAL NOT NULL,
    "pondId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "do_mg_l" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "temp_c" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ph" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ammonia" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nitrite" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nitrate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "salinity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "turbidity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tds" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "orp" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "chlorine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "water_level" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ManualLogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AQISLogs" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "pondId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "do_mg_l" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "temp_c" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ph" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ammonia" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nitrate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nitrite" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "salinity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "turbidity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tds" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "orp" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "chlorine" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "water_level" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "battery_level" INTEGER NOT NULL DEFAULT 0,
    "signal_strength" INTEGER NOT NULL DEFAULT 0,
    "location_coordinates" JSONB NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AQISLogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceAlert" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DeviceAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeatherLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "farmId" TEXT NOT NULL,
    "air_temp_c" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "humidity_percent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "wind_speed_mps" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "wind_direction_deg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "solar_rotation_deg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "uvi_index" INTEGER NOT NULL DEFAULT 0,
    "light_intensity_lux" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "baro_pressure_hpa" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rainfall_mm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "battery_level" INTEGER NOT NULL DEFAULT 0,
    "signal_strength" INTEGER NOT NULL DEFAULT 0,
    "location_coordinates" JSONB NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeatherLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeviceMetric" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "messageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DeviceMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DroneSensorLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "pondId" TEXT NOT NULL,
    "depth_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "speed_mps" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "temperature_c" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "battery_level" INTEGER NOT NULL DEFAULT 0,
    "signal_strength_lora" INTEGER NOT NULL DEFAULT 0,
    "imu_heading" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "imu_yaw" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "imu_pitch" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "imu_roll" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "solar_voltage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "battery_voltage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "charge_percent" INTEGER NOT NULL DEFAULT 0,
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
    "fish_count_estimate" INTEGER NOT NULL DEFAULT 0,
    "fish_size_min_cm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fish_size_max_cm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fish_size_avg_cm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fish_health_anomalies_detected" BOOLEAN NOT NULL,
    "dead_fish_detected" BOOLEAN NOT NULL,
    "feed_leftover_detected" BOOLEAN NOT NULL,
    "algae_bloom_detected" BOOLEAN NOT NULL,
    "cage_net_damage_detected" BOOLEAN NOT NULL,
    "sludge_accumulation_level" TEXT NOT NULL,
    "sediment_clarity" TEXT NOT NULL,
    "water_visibility_depth_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "model_version" TEXT NOT NULL,
    "processing_duration_ms" INTEGER NOT NULL DEFAULT 0,
    "source" TEXT NOT NULL,
    "fish_health_confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dead_fish_confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "net_damage_confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bounding_boxes" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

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
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "UnknownDeviceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LastSeen" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "lastSeen" TIMESTAMP(3) NOT NULL,
    "lastData" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LastSeen_pkey" PRIMARY KEY ("id")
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

-- CreateTable
CREATE TABLE "Plan" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "subscriptionType" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxFarms" INTEGER NOT NULL DEFAULT 0,
    "maxDevices" INTEGER NOT NULL DEFAULT 0,
    "trialPeriod" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Purchases" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "planId" INTEGER NOT NULL,
    "dop" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "paymentStatus" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "metaData" TEXT NOT NULL,
    "razorpaypaymentId" TEXT NOT NULL,
    "razorpayresponse" TEXT NOT NULL,

    CONSTRAINT "Purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subcription" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "purchaseId" INTEGER NOT NULL,
    "tenantId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "trialPeriod" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Subcription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubcriptionHistory" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "purchaseId" INTEGER NOT NULL,
    "tenantId" TEXT NOT NULL,
    "trialPeriod" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SubcriptionHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "farmId" TEXT,
    "pondId" TEXT,
    "notifyType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Support" (
    "id" SERIAL NOT NULL,
    "ticketno" TEXT NOT NULL,
    "status" "SupportStatus" NOT NULL DEFAULT 'OPEN',
    "userId" TEXT NOT NULL,
    "farmId" TEXT,
    "pondId" TEXT,
    "deviceId" TEXT,
    "issue" TEXT NOT NULL,
    "resolution" TEXT,
    "screenshotUrl" TEXT,
    "severity" "SupportSeverity" NOT NULL DEFAULT 'LOW',
    "severityTypeId" INTEGER,
    "statusTypeId" INTEGER,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Support_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportSeverityTypes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "severityType" TEXT NOT NULL,

    CONSTRAINT "SupportSeverityTypes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportStatusTypes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "statusType" TEXT NOT NULL,

    CONSTRAINT "SupportStatusTypes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tenent_tenantId_key" ON "Tenent"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Users_phone_key" ON "Users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Users_apiKey_key" ON "Users"("apiKey");

-- CreateIndex
CREATE UNIQUE INDEX "RoleTypes_roleType_key" ON "RoleTypes"("roleType");

-- CreateIndex
CREATE UNIQUE INDEX "Device_deviceId_key" ON "Device"("deviceId");

-- CreateIndex
CREATE INDEX "AQISLogs_deviceId_timestamp_idx" ON "AQISLogs"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DeviceAlert_deviceId_createdAt_idx" ON "DeviceAlert"("deviceId", "createdAt");

-- CreateIndex
CREATE INDEX "WeatherLog_deviceId_timestamp_idx" ON "WeatherLog"("deviceId", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "DeviceMetric_deviceId_timestamp_key" ON "DeviceMetric"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DroneSensorLog_deviceId_timestamp_idx" ON "DroneSensorLog"("deviceId", "timestamp");

-- CreateIndex
CREATE INDEX "DroneAIInsight_deviceId_timestamp_idx" ON "DroneAIInsight"("deviceId", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "LastSeen_deviceId_key" ON "LastSeen"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "Hub_hubCode_key" ON "Hub"("hubCode");

-- CreateIndex
CREATE UNIQUE INDEX "Hub_apiKey_key" ON "Hub"("apiKey");

-- CreateIndex
CREATE UNIQUE INDEX "Support_ticketno_key" ON "Support"("ticketno");

-- AddForeignKey
ALTER TABLE "UserRoles" ADD CONSTRAINT "UserRoles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAddress" ADD CONSTRAINT "UserAddress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farms" ADD CONSTRAINT "Farms_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ponds" ADD CONSTRAINT "Ponds_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_pondId_fkey" FOREIGN KEY ("pondId") REFERENCES "Ponds"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AQISLogs" ADD CONSTRAINT "AQISLogs_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherLog" ADD CONSTRAINT "WeatherLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceMetric" ADD CONSTRAINT "DeviceMetric_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DroneSensorLog" ADD CONSTRAINT "DroneSensorLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DroneAIInsight" ADD CONSTRAINT "DroneAIInsight_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LastSeen" ADD CONSTRAINT "LastSeen_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hub" ADD CONSTRAINT "Hub_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_pondId_fkey" FOREIGN KEY ("pondId") REFERENCES "Ponds"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_severityTypeId_fkey" FOREIGN KEY ("severityTypeId") REFERENCES "SupportSeverityTypes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_statusTypeId_fkey" FOREIGN KEY ("statusTypeId") REFERENCES "SupportStatusTypes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

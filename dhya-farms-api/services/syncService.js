// services/syncService.js

import { PrismaClient } from '@prisma/client';
import { prismaRetry } from '../utils/prismaRetry.js';

const prisma = new PrismaClient();

/**
 * Handle bulk sync from MQTT hub to cloud
 * 
 * @param {object} params
 * @param {string} params.hub_id
 * @param {string} params.type - One of: 'aqis', 'weather', 'drone'
 * @param {string} params.timestamp
 * @param {Array} params.records
 * @param {string} [params.userId]
 */
export async function processSyncDump({ hub_id, type, timestamp, records, userId = null }) {
  const results = {
    processed: 0,
    failed: 0,
    fallbackRaw: 0,
  };

  for (const entry of records) {
    const { device_id, pond_id, data } = entry;

    try {
      if (type === 'aqis') {
        await prismaRetry(() =>
          prisma.aQISLog.create({
            data: {
              deviceId: device_id,
              pondId: pond_id,
              timestamp: new Date(entry.timestamp || timestamp),
              do_mg_l: data.do_mg_l,
              temp_c: data.temp_c,
              ph: data.ph,
              ammonia: data.ammonia || 0,
              nitrite: data.nitrite || 0,
              nitrate: data.nitrate || 0,
              salinity: data.salinity || 0,
              turbidity: data.turbidity || 0,
              tds: data.tds || 0,
              orp: data.orp || 0,
              chlorine: data.chlorine || 0,
              water_level: data.water_level || 0,
              battery_level: data.battery_level || 0,
              signal_strength: data.signal_strength || 0,
              location_coordinates: data.location_coordinates || {},
              isLive: data.isLive || false,
            },
          }),
          'sync-aqis'
        );
      } else if (type === 'weather') {
        await prismaRetry(() =>
          prisma.weatherLog.create({
            data: {
              deviceId: device_id,
              timestamp: new Date(entry.timestamp || timestamp),
              farmId: data.farm_id || 'unknown',
              air_temp_c: data.air_temp_c,
              humidity_percent: data.humidity_percent,
              wind_speed_mps: data.wind_speed_mps,
              wind_direction_deg: data.wind_direction_deg,
              solar_rotation_deg: data.solar_rotation_deg,
              uvi_index: data.uvi_index,
              light_intensity_lux: data.light_intensity_lux,
              baro_pressure_hpa: data.baro_pressure_hpa,
              rainfall_mm: data.rainfall_mm,
              battery_level: data.battery_level,
              signal_strength: data.signal_strength,
              location_coordinates: data.location_coordinates || {},
              isLive: data.isLive || false,
            },
          }),
          'sync-weather'
        );
      } else if (type === 'drone') {
        await prismaRetry(() =>
          prisma.droneSensorLog.create({
            data: {
              deviceId: device_id,
              pondId: pond_id,
              timestamp: new Date(entry.timestamp || timestamp),
              depth_m: data.depth_m,
              speed_mps: data.speed_mps,
              temperature_c: data.temperature_c,
              battery_level: data.battery_level,
              signal_strength_lora: data.signal_strength_lora,
              imu_heading: data.imu_heading,
              imu_yaw: data.imu_yaw,
              imu_pitch: data.imu_pitch,
              imu_roll: data.imu_roll,
              solar_voltage: data.solar_voltage,
              battery_voltage: data.battery_voltage,
              charge_percent: data.charge_percent,
              video_type: data.video_type,
              rx_device: data.rx_device,
              video_status: data.video_status,
              frame_id: data.frame_id,
              firmware_buoy_version: data.firmware_buoy_version,
              firmware_drone_version: data.firmware_drone_version,
              status: data.status,
              isLive: data.isLive || false,
            },
          }),
          'sync-drone'
        );
      } else {
        throw new Error(`Unsupported data type: "${type}"`);
      }

      results.processed++;
    } catch (err) {
      console.warn(`⚠️ Failed to insert ${type} for ${device_id}. Fallback to rawLog.`, err.message);
      results.failed++;

      await prismaRetry(() =>
        prisma.rawLog.create({
          data: {
            topic: `dhya/fallback/${type}/${device_id}`,
            deviceId: device_id,
            rawPayload: entry,
            timestamp: new Date(entry.timestamp || timestamp),
            hubId: hub_id,
            userId: userId,
          },
        }),
        'fallback-raw'
      );

      results.fallbackRaw++;
    }
  }

  return results;
}
// schemas/hubSchemas.js

export const registerHubSchema = {
    summary: 'Register a new Hub',
    tags: ['Hub'],
    body: {
      type: 'object',
      required: ['hubCode', 'version', 'ipAddress'],
      properties: {
        hubCode: {
          type: 'string',
          description: 'Unique hub identifier (printed on device)',
        },
        version: {
          type: 'string',
          description: 'Firmware or software version of the hub',
        },
        ipAddress: {
          type: 'string',
          description: 'Local IP address of the hub',
        },
        metadata: {
          type: 'object',
          description: 'Optional metadata such as location, battery status, system info',
          additionalProperties: true,
        },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          hub: { type: 'object' },
        },
      },
    },
  };
  
  export const heartbeatSchema = {
    summary: 'Send heartbeat from Hub',
    tags: ['Hub'],
    body: {
      type: 'object',
      required: ['hubCode'],
      properties: {
        hubCode: {
          type: 'string',
          description: 'Unique hub code',
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
          description: 'Timestamp of the heartbeat (optional; defaults to now)',
        },
        metrics: {
          type: 'object',
          description: 'Optional metrics such as CPU usage, memory, etc.',
          additionalProperties: true,
        },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          data: { type: 'object' },
        },
      },
    },
  };
  
  export const uploadSchema = {
    summary: '5-minute data batch upload from Hub',
    tags: ['Hub'],
    body: {
      type: 'object',
      required: ['hubCode', 'timestamp', 'batch'],
      properties: {
        hubCode: {
          type: 'string',
          description: 'Hub code that is sending the data',
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
          description: 'Timestamp of batch generation',
        },
        batch: {
          type: 'array',
          description: 'Array of data entries from devices',
          items: {
            type: 'object',
            required: ['type', 'device_id', 'timestamp', 'data'],
            properties: {
              type: {
                type: 'string',
                enum: ['aqis', 'weather', 'drone'],
                description: 'Type of device sending the data',
              },
              device_id: {
                type: 'string',
                description: 'Unique device identifier',
              },
              pond_id: {
                type: 'string',
                description: 'Pond ID this device is linked to',
              },
              timestamp: {
                type: 'string',
                format: 'date-time',
                description: 'Timestamp when data was recorded',
              },
              data: {
                type: 'object',
                description: 'Actual sensor payload',
                additionalProperties: true,
              },
            },
          },
        },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          stats: { type: 'object' },
        },
      },
    },
  };
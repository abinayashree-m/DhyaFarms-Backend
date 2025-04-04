// File: utils/prismaRetry.js

export async function prismaRetry(operation, label = 'operation', retries = 3, delayMs = 100) 
{
    let attempt = 0;
    while (attempt < retries) {
      try {
        return await operation();
      } catch (err) {
        console.warn(`⚠️ [${label}] Attempt ${attempt + 1} failed: ${err.message}`);
        attempt++;
        if (attempt < retries) await new Promise(res => setTimeout(res, delayMs));
      }
    }
    console.error(`📝 Final fallback logged for [${label}]`);
  }
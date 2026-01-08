import axios from 'axios';
import { config } from '../config/environment';
import { logger } from '../utils/logger';

interface ExchangeRateResponse {
  result: string;
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base_code: string;
  target_code?: string;
  conversion_rate?: number;
  conversion_rates: Record<string, number>;
}

export class CurrencyService {
  private cache: Map<string, { rate: number; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 3600000; // 1 hour in milliseconds
  private readonly API_BASE_URL = 'https://v6.exchangerate-api.com/v6';

  async getExchangeRate(from: string, to: string): Promise<number> {
    if (from === to) return 1;

    const cacheKey = `${from}-${to}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      logger.info(`Using cached exchange rate for ${from} to ${to}: ${cached.rate}`);
      return cached.rate;
    }

    try {
      // Try direct pair endpoint first
      const pairApiUrl = `${this.API_BASE_URL}/${config.currencyApiKey}/pair/${from}/${to}`;
      logger.info(`Fetching exchange rate from pair API: ${pairApiUrl}`);

      try {
        const pairResponse = await axios.get<ExchangeRateResponse>(
          pairApiUrl,
          {
            timeout: 10000,
            headers: {
              'Accept': 'application/json'
            }
          }
        );

        if (pairResponse.data.conversion_rate) {
          const rate = pairResponse.data.conversion_rate;
          logger.info(`Direct pair rate fetched: ${from} to ${to} = ${rate}`);
          
          this.cache.set(cacheKey, {
            rate,
            timestamp: Date.now()
          });
          
          return rate;
        }
      } catch (error) {
        const errorMessage = axios.isAxiosError(error) 
          ? `${error.message} - ${error.response?.statusText}`
          : 'Unknown error';
        logger.warn(`Pair endpoint failed, falling back to latest rates. Error: ${errorMessage}`);
      }

      // Fallback to latest rates endpoint
      const latestApiUrl = `${this.API_BASE_URL}/${config.currencyApiKey}/latest/${from}`;
      logger.info(`Fetching exchange rate from latest API: ${latestApiUrl}`);

      const response = await axios.get<ExchangeRateResponse>(
        latestApiUrl,
        {
          timeout: 10000,
          headers: {
            'Accept': 'application/json'
          }
        }
      );

      logger.info('API Response:', {
        status: response.status,
        baseCode: response.data.base_code,
        availableCurrencies: Object.keys(response.data.conversion_rates)
      });

      const rate = response.data.conversion_rates[to];
      
      if (!rate) {
        throw new Error(`Exchange rate not found for ${from} to ${to}. Available currencies: ${Object.keys(response.data.conversion_rates).join(', ')}`);
      }

      // Cache the result
      this.cache.set(cacheKey, {
        rate,
        timestamp: Date.now()
      });

      logger.info(`Exchange rate fetched: ${from} to ${to} = ${rate}`);
      return rate;
      
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logger.error('API Error Details:', {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          config: {
            url: error.config?.url,
            method: error.config?.method,
            headers: error.config?.headers
          }
        });
      } else {
        logger.error('Non-Axios error:', error);
      }
      
      // Return cached value if available, even if expired
      if (cached) {
        logger.warn(`Using expired cached exchange rate for ${from} to ${to}`);
        return cached.rate;
      }
      
      // Fallback rates as last resort
      const fallbackRates: Record<string, number> = {
        'USD-INR': 83.0,
        'INR-USD': 0.012
      };
      
      const fallbackRate = fallbackRates[cacheKey];
      if (fallbackRate) {
        logger.warn(`Using fallback exchange rate for ${from} to ${to}: ${fallbackRate}`);
        return fallbackRate;
      }
      
      throw new Error('Unable to fetch exchange rate');
    }
  }

  convertPrice(amount: number, fromCurrency: string, toCurrency: string, rate: number): number {
    return parseFloat((amount * rate).toFixed(2));
  }

  clearCache(): void {
    this.cache.clear();
    logger.info('Currency exchange rate cache cleared');
  }
}

export const currencyService = new CurrencyService();

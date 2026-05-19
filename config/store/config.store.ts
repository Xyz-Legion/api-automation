
import { ConfigInterface, configJson } from '@config';
// import { logger } from '@libs/utils/logger';

// In-memory config store using a Map, keyed by APP_NAME
let config: ConfigInterface.App = undefined;
export const ConfigStore = {
  // Set the configuration
  setConfig: (newConfig: ConfigInterface.App): void => {
    if (!config) {
      config = newConfig;
    } else {
      // logger.info("Config is already loaded. Skipping reset.");
    }
  },

  // Get the configuration by app name
  getConfig: (): ConfigInterface.App | undefined => {
    if (!config) {
      // logger.error("Config not loaded yet.");
      return undefined;
    }
    return config as ConfigInterface.App;
  },

  // set baseurl
  setAppBaseUrl: (newBaseUrl: string): void => {
    if (config) {
      config.baseurl = newBaseUrl;
    } else {
      throw new Error("Configuration not loaded.");
    }
  },

  // Reset the configuration (if needed)
  resetConfig: (): void => {
    config= undefined;
  }

};

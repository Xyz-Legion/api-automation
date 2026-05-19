
import { ConfigStore, ConfigInterface, configJson } from "@config";
// import { logger } from '@libs/utils/logger';
export function initConfig(): void {
  try {
    // Store the loaded config in the config store
    ConfigStore.setConfig(configJson as ConfigInterface.App);
  } catch (error) {
    // logger.error(`Failed to load configuration:  ${error}`);
    process.exit(1); // Stop the app if configuration is not loaded
  }
}
/**
 * Central registry for billing plugins.
 * Responsible for loading the active plugin based on system configuration.
 */
class PluginRegistry {
  /**
   * Retrieves the currently active billing plugin.
   * @param {import('../../domain/admin/IConfiguracionRepository.js').IConfiguracionRepository} configRepo
   * @returns {Promise<import('./IBillingPlugin.js').default|null>}
   */
  static async getPlugin(configRepo) {
    const configuraciones = await configRepo.obtener();
    const pluginConfig = configuraciones.find(c => c.clave === 'billing_plugin_active');

    if (!pluginConfig || !pluginConfig.valor) {
      return null;
    }

    const pluginName = pluginConfig.valor.toLowerCase();

    try {
      if (pluginName === 'facto') {
        // We use dynamic import because the plugin file might not exist yet (Task 3)
        // or we might want to avoid loading all plugins at startup.
        const { FactoPlugin } = await import('./facto/FactoPlugin.js');
        
        // Fetch specific config for the plugin if needed
        const configRaw = configuraciones.find(c => c.clave === 'billing_plugin_config');
        let options = {};
        if (configRaw && configRaw.valor) {
          try {
            options = JSON.parse(configRaw.valor);
          } catch (e) {
            console.error('Error parsing billing_plugin_config:', e);
          }
        }

        return new FactoPlugin(options);
      }
    } catch (error) {
      console.error(`Failed to load plugin "${pluginName}":`, error.message);
      return null;
    }

    return null;
  }
}

export default PluginRegistry;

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
      // Fetch specific config for the plugin if needed
      const configRaw = configuraciones.find(c => c.clave === 'billing_plugin_config');
      let options = {};
      if (configRaw && configRaw.valor) {
        try {
          options = typeof configRaw.valor === 'string' ? JSON.parse(configRaw.valor) : configRaw.valor;
        } catch (e) {
          // Parse failure defaults to empty options
        }
      }

      if (pluginName === 'facto') {
        const { FactoPlugin } = await import('./facto/FactoPlugin.js');
        return new FactoPlugin(options);
      }

      if (pluginName === 'openfactura') {
        const { OpenFacturaPlugin } = await import('./openfactura/OpenFacturaPlugin.js');
        return new OpenFacturaPlugin(options);
      }
    } catch (error) {
      return null;
    }

    return null;
  }
}

export default PluginRegistry;

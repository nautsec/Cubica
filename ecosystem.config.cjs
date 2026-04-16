// ecosystem.config.cjs — configuración PM2 para Cúbica ERP
// Uso: pm2 start ecosystem.config.cjs --env production
// IMPORTANTE: Este archivo usa .cjs porque el proyecto es ESM ("type":"module")

module.exports = {
  apps: [
    {
      name: 'cubica-erp',
      script: 'src/interface/http/server.js',

      // Node.js con soporte ESM nativo
      interpreter: 'node',
      interpreter_args: '--experimental-vm-modules',

      // Instancias: 'max' usa todos los núcleos disponibles del VPS
      // Cambiar a un número fijo si el VPS tiene poca RAM (ej: 2)
      instances: 'max',
      exec_mode: 'cluster',

      // Variables de entorno base (NO incluir secretos aquí — usar .env)
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },

      // Variables de entorno de producción
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },

      // Reinicio automático
      watch: false,                   // nunca watch en producción
      max_memory_restart: '512M',     // reinicia si consume más de 512 MB
      restart_delay: 3000,            // espera 3s antes de reiniciar
      max_restarts: 10,               // máximo 10 reinicios seguidos
      min_uptime: '10s',              // si muere antes de 10s, cuenta como fallo

      // Logs
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

      // Señales de shutdown limpio
      kill_timeout: 5000,
      listen_timeout: 8000,
      shutdown_with_message: true,
    },
  ],
};

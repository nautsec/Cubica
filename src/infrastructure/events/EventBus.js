import { EventEmitter } from 'events';

/**
 * EventBus - Bus de eventos centralizado para desacoplamiento de módulos.
 * Implementación basada en el patrón Pub/Sub utilizando EventEmitter de Node.js.
 */
class EventBus {
  constructor() {
    this.emitter = new EventEmitter();
  }

  /**
   * Publica un evento en el bus.
   * @param {string} eventName - Nombre del evento (ej: 'FacturaPagada')
   * @param {any} data - Datos asociados al evento
   */
  async publish(eventName, data) {
    console.log(`[EventBus] Publicando evento: ${eventName}`);
    this.emitter.emit(eventName, data);
  }

  /**
   * Se suscribe a un evento.
   * @param {string} eventName - Nombre del evento a escuchar
   * @param {Function} callback - Función que se ejecutará al recibir el evento
   */
  subscribe(eventName, callback) {
    console.log(`[EventBus] Nuevo suscriptor para: ${eventName}`);
    this.emitter.on(eventName, callback);
  }
}

// Exportamos una instancia única (Singleton)
export const eventBus = new EventBus();

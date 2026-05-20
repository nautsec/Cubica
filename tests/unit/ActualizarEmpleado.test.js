import { Empleado } from '../../src/domain/rrhh/Empleado.js';
import { ActualizarEmpleado } from '../../src/application/rrhh/ActualizarEmpleado.js';
import assert from 'node:assert';
import { describe, it } from 'node:test';

describe('ActualizarEmpleado Unit Tests', () => {
  it('debe actualizar un empleado y registrar cambios en el historial', async () => {
    let repoGuardarLlamado = false;
    let historialGuardados = [];

    const mockRepo = {
      buscarPorId: async (id) => {
        return new Empleado({
          id: id,
          nombre: 'Juan',
          apellidoPaterno: 'Perez',
          cargo: 'Desarrollador',
          departamento: 'TI',
          sueldoBase: 1000000,
          tipoContrato: 'indefinido'
        });
      },
      guardar: async (empleado) => {
        repoGuardarLlamado = true;
        return empleado;
      }
    };

    const mockHistorialRepo = {
      guardar: async (entrada) => {
        historialGuardados.push(entrada);
      }
    };

    const useCase = new ActualizarEmpleado(mockRepo, mockHistorialRepo);

    const cambios = {
      cargo: 'Senior Developer',
      sueldoBase: 1200000
    };

    const resultado = await useCase.ejecutar(1, cambios);

    assert.strictEqual(repoGuardarLlamado, true);
    assert.strictEqual(resultado.cargo, 'Senior Developer');
    assert.strictEqual(resultado.sueldoBase, 1200000);

    assert.strictEqual(historialGuardados.length, 2);
    
    const registroCargo = historialGuardados.find(c => c.campoModificado === 'cargo');
    assert.strictEqual(registroCargo.valorAntiguo, 'Desarrollador');
    assert.strictEqual(registroCargo.valorNuevo, 'Senior Developer');

    const registroSueldo = historialGuardados.find(c => c.campoModificado === 'sueldoBase');
    assert.strictEqual(registroSueldo.valorAntiguo, '1000000');
    assert.strictEqual(registroSueldo.valorNuevo, '1200000');
  });

  it('no debe registrar cambios si los valores son iguales', async () => {
    let historialGuardados = [];

    const mockRepo = {
      buscarPorId: async (id) => {
        return new Empleado({
          id: id,
          nombre: 'Juan',
          cargo: 'Desarrollador',
          sueldoBase: 1000000
        });
      },
      guardar: async (empleado) => empleado
    };

    const mockHistorialRepo = {
      guardar: async (entrada) => {
        historialGuardados.push(entrada);
      }
    };

    const useCase = new ActualizarEmpleado(mockRepo, mockHistorialRepo);

    const cambios = {
      cargo: 'Desarrollador', // igual
      sueldoBase: '1000000' // igual (string vs number)
    };

    await useCase.ejecutar(1, cambios);

    assert.strictEqual(historialGuardados.length, 0);
  });
});

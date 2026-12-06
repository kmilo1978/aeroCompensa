import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluarCasoLegal, type EvaluacionInput } from './legal-engine.ts';

const FECHA_EVAL = '2026-12-05';

describe('AeroCompensa Triple Motor Legal', () => {
  describe('Motor 1: EU261 y UK261', () => {
    it('EU261: CO -> EU en aerolínea europea (BOG -> MAD en IB) con retraso >= 3h otorga 600 EUR por pasajero', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 2,
        fecha_incidente: '2026-10-10',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'IB6586',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            retraso_minutos: 210,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'EU261');
      assert.equal(res.monto, 1200);
      assert.equal(res.moneda, 'EUR');
      assert.equal(res.modelo_cobro, 'comision');
      assert.equal(res.porcentaje_comision, 25);
    });

    it('EU261: EU -> CO en aerolínea no europea (MAD -> BOG en AV) aplica EU261 (600 EUR)', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-11-01',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AV011',
            aerolinea_operadora_iata: 'AV',
            origen_iata: 'MAD',
            destino_iata: 'BOG',
            retraso_minutos: 185,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'EU261');
      assert.equal(res.monto, 600);
      assert.equal(res.moneda, 'EUR');
    });

    it('UK261: LHR -> BOG o BOG -> LHR en BA otorga 520 GBP por pasajero', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-11-15',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'BA274',
            aerolinea_operadora_iata: 'BA',
            origen_iata: 'BOG',
            destino_iata: 'LHR',
            retraso_minutos: 240,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'UK261');
      assert.equal(res.monto, 520);
      assert.equal(res.moneda, 'GBP');
    });

    it('EU261 Cancelación: aviso < 14 días sin reemplazo calificado es elegible', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'cancelacion',
        pasajeros: 1,
        fecha_incidente: '2026-11-20',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AF423',
            aerolinea_operadora_iata: 'AF',
            origen_iata: 'BOG',
            destino_iata: 'CDG',
            cancelado: true,
            dias_aviso_cancelacion: 5,
            reemplazo_ofrecido: false,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'EU261');
      assert.equal(res.monto, 600);
    });

    it('EU261 Cancelación: aviso >= 14 días NO es elegible', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'cancelacion',
        pasajeros: 1,
        fecha_incidente: '2026-11-20',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'KL749',
            aerolinea_operadora_iata: 'KL',
            origen_iata: 'AMS',
            destino_iata: 'BOG',
            cancelado: true,
            dias_aviso_cancelacion: 15,
          },
        ],
      });

      assert.equal(res.elegible, false);
      assert.equal(res.ley, 'NO_ELEGIBLE');
    });

    it('EU261 Embarque denegado: involuntario es elegible, voluntario (bonos) es rechazado', () => {
      const base: EvaluacionInput = {
        tipo_incidente: 'embarque_denegado',
        pasajeros: 1,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'LH543',
            aerolinea_operadora_iata: 'LH',
            origen_iata: 'BOG',
            destino_iata: 'FRA',
          },
        ],
      };

      const involuntario = evaluarCasoLegal({ ...base, acepto_bonos_voluntarios: false });
      assert.equal(involuntario.elegible, true);
      assert.equal(involuntario.monto, 600);

      const voluntario = evaluarCasoLegal({ ...base, acepto_bonos_voluntarios: true });
      assert.equal(voluntario.elegible, false);
    });

    it('EU261 Conexión perdida: mismo PNR >= 3h en destino final es elegible; PNR separados es rechazado', () => {
      const mismoPnr = evaluarCasoLegal({
        tipo_incidente: 'conexion_perdida',
        pasajeros: 1,
        fecha_incidente: '2026-10-05',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'IB6586',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            mismo_pnr: true,
            retraso_minutos: 60,
          },
          {
            orden: 2,
            numero_vuelo: 'IB3162',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'MAD',
            destino_iata: 'BCN',
            mismo_pnr: true,
            retraso_minutos: 240,
          },
        ],
      });
      assert.equal(mismoPnr.elegible, true);
      assert.equal(mismoPnr.ley, 'EU261');

      const pnrSeparado = evaluarCasoLegal({
        tipo_incidente: 'conexion_perdida',
        pasajeros: 1,
        fecha_incidente: '2026-10-05',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'IB6586',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            mismo_pnr: true,
            retraso_minutos: 60,
          },
          {
            orden: 2,
            numero_vuelo: 'VY1002',
            aerolinea_operadora_iata: 'VY',
            origen_iata: 'MAD',
            destino_iata: 'BCN',
            mismo_pnr: false,
            retraso_minutos: 240,
          },
        ],
      });
      assert.equal(pnrSeparado.elegible, false);
    });

    it('EU261 Exenciones: clima severo (METAR) exime, pero falla técnica NO exime', () => {
      const clima = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-10-01',
        fecha_evaluacion: FECHA_EVAL,
        circunstancias_extraordinarias: true,
        motivo_extraordinario: 'Tormenta eléctrica y cierre de pista',
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'UX022',
            aerolinea_operadora_iata: 'UX',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            retraso_minutos: 300,
            metar_severo: true,
          },
        ],
      });
      assert.equal(clima.elegible, false);

      const fallaTecnica = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-10-01',
        fecha_evaluacion: FECHA_EVAL,
        circunstancias_extraordinarias: true,
        falla_tecnica: true,
        motivo_extraordinario: 'Falla técnica en sistema hidráulico',
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'UX022',
            aerolinea_operadora_iata: 'UX',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            retraso_minutos: 300,
          },
        ],
      });
      assert.equal(fallaTecnica.elegible, true);
      assert.equal(fallaTecnica.monto, 600);
    });

    it('EU261 Prescripción: vuelo > 5 años atrás es rechazado', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2020-01-15',
        fecha_evaluacion: FECHA_EVAL,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'IB6586',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            retraso_minutos: 240,
          },
        ],
      });

      assert.equal(res.elegible, false);
      assert.equal(res.plazos.dentro_de_plazo, false);
    });
  });

  describe('Motor 2: RAC 3.10 + Ley 1480 + DOT 14 CFR Part 250', () => {
    it('RAC 3.10: CO -> EU en aerolínea no europea (BOG -> MAD en AV) o CO <-> Américas > 5h otorga 30% y pago_fijo $69.000 COP', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        valor_tiquete_cop: 4_000_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AV010',
            aerolinea_operadora_iata: 'AV',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
            retraso_minutos: 360,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'RAC3');
      assert.equal(res.monto, 1_200_000);
      assert.equal(res.moneda, 'COP');
      assert.equal(res.modelo_cobro, 'pago_fijo');
      assert.equal(res.pago_fijo_monto, 69_000);
    });

    it('RAC 3.10: retraso <= 5h (300 min) NO es elegible', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        valor_tiquete_cop: 1_500_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'CM154',
            aerolinea_operadora_iata: 'CM',
            origen_iata: 'BOG',
            destino_iata: 'PTY',
            retraso_minutos: 295,
          },
        ],
      });

      assert.equal(res.elegible, false);
    });

    it('RAC 3.10: grupo (>= 3 pasajeros) o clase ejecutiva cambia automáticamente a modelo comisión (25%)', () => {
      const grupo = evaluarCasoLegal({
        tipo_incidente: 'cancelacion',
        pasajeros: 3,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        valor_tiquete_cop: 6_000_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'LA4010',
            aerolinea_operadora_iata: 'LA',
            origen_iata: 'BOG',
            destino_iata: 'MIA',
            cancelado: true,
          },
        ],
      });
      assert.equal(grupo.elegible, true);
      assert.equal(grupo.modelo_cobro, 'comision');
      assert.equal(grupo.porcentaje_comision, 25);

      const ejecutiva = evaluarCasoLegal({
        tipo_incidente: 'retraso',
        pasajeros: 1,
        clase_ejecutiva: true,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        valor_tiquete_cop: 8_000_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AV008',
            aerolinea_operadora_iata: 'AV',
            origen_iata: 'BOG',
            destino_iata: 'JFK',
            retraso_minutos: 350,
          },
        ],
      });
      assert.equal(ejecutiva.elegible, true);
      assert.equal(ejecutiva.modelo_cobro, 'comision');
      assert.equal(ejecutiva.pago_fijo_monto, 0);
    });

    it('DOT 14 CFR Part 250: embarque denegado involuntario saliendo de EE.UU. (>4h) otorga hasta $1,550 USD', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'embarque_denegado',
        pasajeros: 1,
        fecha_incidente: '2026-11-12',
        fecha_evaluacion: FECHA_EVAL,
        valor_tiquete_usd: 500,
        acepto_bonos_voluntarios: false,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AA915',
            aerolinea_operadora_iata: 'AA',
            origen_iata: 'MIA',
            destino_iata: 'BOG',
            retraso_minutos: 300,
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'DOT_250');
      assert.equal(res.monto, 1550);
      assert.equal(res.moneda, 'USD');
    });
  });

  describe('Motor 3: Convenio de Montreal 1999 (Equipaje)', () => {
    it('Montreal: maleta dañada <= 7 días con PIR y facturas otorga tope 1519 DEG/pasajero', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'maleta_danada',
        pasajeros: 1,
        fecha_incidente: '2026-11-25',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'BOGAV12345',
        tiene_facturas: true,
        dias_desde_entrega_equipaje: 5,
        valor_danos_cop: 900_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AV020',
            aerolinea_operadora_iata: 'AV',
            origen_iata: 'BOG',
            destino_iata: 'MEX',
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'MONTREAL_1999');
      assert.equal(res.monto, 1519);
      assert.equal(res.moneda, 'DEG');
      assert.equal(res.modelo_cobro, 'pago_fijo');
    });

    it('Montreal: maleta dañada > 7 días caduca y es rechazada', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'maleta_danada',
        pasajeros: 1,
        fecha_incidente: '2026-11-01',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'BOGAV12345',
        tiene_facturas: true,
        dias_desde_entrega_equipaje: 9,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AV020',
            aerolinea_operadora_iata: 'AV',
            origen_iata: 'BOG',
            destino_iata: 'MEX',
          },
        ],
      });

      assert.equal(res.elegible, false);
      assert.equal(res.plazos.dentro_de_plazo, false);
    });

    it('Montreal: maleta retrasada <= 21 días es elegible; > 21 días caduca', () => {
      const enPlazo = evaluarCasoLegal({
        tipo_incidente: 'maleta_retrasada',
        pasajeros: 1,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'MIAAA9988',
        tiene_facturas: true,
        dias_desde_entrega_equipaje: 18,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AA915',
            aerolinea_operadora_iata: 'AA',
            origen_iata: 'MIA',
            destino_iata: 'BOG',
          },
        ],
      });
      assert.equal(enPlazo.elegible, true);

      const fueraPlazo = evaluarCasoLegal({
        tipo_incidente: 'maleta_retrasada',
        pasajeros: 1,
        fecha_incidente: '2026-11-10',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'MIAAA9988',
        tiene_facturas: true,
        dias_desde_entrega_equipaje: 23,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'AA915',
            aerolinea_operadora_iata: 'AA',
            origen_iata: 'MIA',
            destino_iata: 'BOG',
          },
        ],
      });
      assert.equal(fueraPlazo.elegible, false);
    });

    it('Montreal: maleta perdida (> 21 días) con daños > $2.500.000 COP cambia a comisión (25%)', () => {
      const res = evaluarCasoLegal({
        tipo_incidente: 'maleta_perdida',
        pasajeros: 1,
        fecha_incidente: '2026-10-01',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'MADIB7771',
        tiene_facturas: true,
        dias_sin_entrega_equipaje: 28,
        valor_danos_cop: 3_200_000,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'IB6586',
            aerolinea_operadora_iata: 'IB',
            origen_iata: 'BOG',
            destino_iata: 'MAD',
          },
        ],
      });

      assert.equal(res.elegible, true);
      assert.equal(res.ley, 'MONTREAL_1999');
      assert.equal(res.modelo_cobro, 'comision');
      assert.equal(res.porcentaje_comision, 25);
    });

    it('Montreal: sin PIR o sin facturas es rechazado', () => {
      const sinPir = evaluarCasoLegal({
        tipo_incidente: 'maleta_perdida',
        pasajeros: 1,
        fecha_incidente: '2026-10-01',
        fecha_evaluacion: FECHA_EVAL,
        tiene_facturas: true,
        dias_sin_entrega_equipaje: 25,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'CM200',
            aerolinea_operadora_iata: 'CM',
            origen_iata: 'BOG',
            destino_iata: 'PTY',
          },
        ],
      });
      assert.equal(sinPir.elegible, false);

      const sinFacturas = evaluarCasoLegal({
        tipo_incidente: 'maleta_perdida',
        pasajeros: 1,
        fecha_incidente: '2026-10-01',
        fecha_evaluacion: FECHA_EVAL,
        numero_pir: 'PTYCM1122',
        tiene_facturas: false,
        dias_sin_entrega_equipaje: 25,
        tramos: [
          {
            orden: 1,
            numero_vuelo: 'CM200',
            aerolinea_operadora_iata: 'CM',
            origen_iata: 'BOG',
            destino_iata: 'PTY',
          },
        ],
      });
      assert.equal(sinFacturas.elegible, false);
    });
  });
});

// src/components/Validator.tsx
import React, { useState } from 'react';
import InvoiceForm from './InvoiceForm';

interface Result {
  valid: boolean;
  type: 'DNI' | 'RUC';
  numero: string;
  nombre: string;
  estado: string;
}

const Validator: React.FC = () => {
  const [numero, setNumero] = useState<string>('');
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showInvoice, setShowInvoice] = useState<boolean>(false);

  const handleBlur = async () => {
    const cleaned = numero.trim();
    if (!cleaned) return;

    if (cleaned.length !== 8 && cleaned.length !== 11) {
      setError('El número debe tener 8 dígitos (DNI) o 11 dígitos (RUC).');
      setResult(null);
      setShowInvoice(false);
      return;
    }

    if (!/^\d+$/.test(cleaned)) {
      setError('El número solo debe contener dígitos.');
      setResult(null);
      setShowInvoice(false);
      return;
    }

    setLoading(true);
    setError(null);
    setShowInvoice(false);

    try {
      const apiUrl = import.meta.env.PROD
        ? 'https://b-boleta-datos.onrender.com'
        : 'http://localhost:8000';

        const res = await fetch(`${apiUrl}/api/validate?numero=${cleaned}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        if (data.valid) {
          setShowInvoice(true);
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setError(err.detail || 'Error al validar el documento.');
        setResult(null);
        setShowInvoice(false);
      }
    } catch {
      setError('Error de conexión con el servidor.');
      setResult(null);
      setShowInvoice(false);
    } finally {
      setLoading(false);
    }
  };

  const isValid = result?.valid === true;

  return (
    <div className="validator-wrapper">
      <div className="validator-container">
        <h1>Validador de Clientes – Facturación Electrónica</h1>
        <p>Ingresa el DNI o RUC del cliente (se detecta automáticamente)</p>

        <div className="input-group">
          <input
            type="text"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            onBlur={handleBlur}
            placeholder="Ej: 75118469 (DNI) o 20100049181 (RUC)"
            maxLength={11}
          />
          {loading && <span className="loading">Validando...</span>}
        </div>

        {error && <div className="error">{error}</div>}

        {result && (
          <div className={`result-box ${isValid ? 'valid' : 'invalid'}`}>
            <p><strong>{result.type}:</strong> {result.numero}</p>
            <p><strong>Nombre:</strong> {result.nombre || '—'}</p>
            <p><strong>Estado:</strong> {result.estado}</p>
          </div>
        )}

        {isValid && !showInvoice && (
          <button
            onClick={() => setShowInvoice(true)}
            className="emit-button"
          >
            ✅ Emitir Comprobante
          </button>
        )}

        {showInvoice && isValid && (
          <InvoiceForm
            cliente={{
              tipo: result.type,
              numero: result.numero,
              nombre: result.nombre,
              estado: result.estado
            }}
            onClose={() => setShowInvoice(false)}
          />
        )}
      </div>
    </div>
  );
};

export default Validator;
// src/components/InvoiceForm.tsx
import React, { useState } from 'react';
import jsPDF from 'jspdf';

interface Cliente {
  tipo: 'DNI' | 'RUC';
  numero: string;
  nombre: string;
  estado: string;
}

interface Props {
  cliente: Cliente;
  onClose: () => void;
}

const InvoiceForm: React.FC<Props> = ({ cliente, onClose }) => {
  const [tipoComprobante, setTipoComprobante] = useState<'boleta' | 'factura'>('boleta');
  const [monto, setMonto] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const generatePDF = () => {
    if (!monto || !descripcion) {
      alert('Por favor completa todos los campos.');
      return;
    }

    setIsGenerating(true);

    const doc = new jsPDF();

    // Encabezado
    doc.setFontSize(18);
    doc.text(`BOLETA DE VENTA`, 20, 20);
    doc.setFontSize(12);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`N°: 001-00000001`, 20, 40);

    // Datos del cliente
    doc.setFontSize(14);
    doc.text('DATOS DEL CLIENTE', 20, 60);
    doc.setFontSize(12);
    doc.text(`${cliente.tipo}: ${cliente.numero}`, 20, 70);
    doc.text(`Nombre: ${cliente.nombre}`, 20, 80);
    doc.text(`Estado: ${cliente.estado}`, 20, 90);

    // Detalle
    doc.setFontSize(14);
    doc.text('DETALLE', 20, 110);
    doc.setFontSize(12);
    doc.text(descripcion, 20, 120);
    doc.text(`Monto: S/ ${monto}`, 20, 130);

    // Pie
    doc.setFontSize(12);
    doc.text('GRACIAS POR SU COMPRA', 20, 150);
    doc.text('Esta es una boleta electrónica simulada.', 20, 160);

    // Descargar
    const fileName = `${tipoComprobante}_${cliente.numero}_${new Date().getTime()}.pdf`;
    doc.save(fileName);

    setIsGenerating(false);
    alert(`✅ Boleta generada y descargada como "${fileName}"`);
    onClose(); // Cerrar el formulario
  };

  return (
    <div className="invoice-form">
      <h2>.Emitir Comprobante </h2>
      <form onSubmit={(e) => { e.preventDefault(); generatePDF(); }}>
        <div className="form-group">
          <label>Tipo de Comprobante:</label>
          <select
            value={tipoComprobante}
            onChange={(e) => setTipoComprobante(e.target.value as 'boleta' | 'factura')}
          >
            <option value="boleta">Boleta</option>
            <option value="factura">Factura</option>
          </select>
        </div>

        <div className="form-group">
          <label>Cliente:</label>
          <input type="text" value={cliente.nombre} readOnly />
        </div>

        <div className="form-group">
          <label>{cliente.tipo}:</label>
          <input type="text" value={cliente.numero} readOnly />
        </div>

        <div className="form-group">
          <label>Monto (S/):</label>
          <input
            type="number"
            step="0.01"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Descripción:</label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            placeholder="Descripción del producto o servicio"
            required
          />
        </div>

        <div className="form-actions">
          <button type="button" onClick={onClose} className="cancel-button">
            Cancelar
          </button>
          <button
            type="submit"
            className="submit-button"
            disabled={isGenerating}
          >
            {isGenerating ? 'Generando...' : '✅ Emitir y Descargar Boleta'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceForm;
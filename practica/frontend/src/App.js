import "./App.css";
import React, { useState, useEffect } from "react";

function App() {
  const [cantidad, setCantidad] = useState(2); // mínimo 2 operandos
  const [numeros, setNumeros] = useState(["", ""]);
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);

  const [filtroOperacion, setFiltroOperacion] = useState("todas");
  const [fecha, setFecha] = useState("");
  const [orden, setOrden] = useState("");
  const [ordenFecha, setOrdenFecha] = useState("");

  const handleCantidadChange = (value) => {
    let n = parseInt(value, 10);
    if (isNaN(n) || n < 2) n = 2; // mínimo 2 operandos
    setCantidad(n);
    setNumeros(Array(n).fill(""));
  };

  const handleNumeroChange = (index, value) => {
    if (!/^-?\d*\.?\d*$/.test(value)) return; // permite positivos/negativos y decimales
    const nuevos = [...numeros];
    nuevos[index] = value;
    setNumeros(nuevos);
  };

  const llamarAPI = async (endpoint) => {
    const res = await fetch(`http://localhost:8089${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cantidad, numeros: numeros.map(Number) }),
    });
    const data = await res.json();
    if (res.ok) {
      setResultado(data.resultado);
      obtenerHistorial();
    } else {
      alert(data.detail || data.error);
    }
  };

  const sumar = () => llamarAPI("/calculadora/sum");
  const restar = () => llamarAPI("/calculadora/resta");
  const multiplicar = () => llamarAPI("/calculadora/multiplicacion");
  const dividir = () => llamarAPI("/calculadora/division");

  const obtenerHistorial = async () => {
    let url = "http://localhost:8089/calculadora/historial?";
    if (filtroOperacion !== "todas") {
      url += `operacion=${encodeURIComponent(filtroOperacion)}&`;
    }
    if (fecha) {
      url += `fecha=${encodeURIComponent(fecha)}&`;
    }
    if (orden) {
      url += `orden_resultado=${encodeURIComponent(orden)}&`;
    }
    if (ordenFecha) {
      url += `orden_fecha=${encodeURIComponent(ordenFecha)}&`;
    }
    const res = await fetch(url);
    const data = await res.json();
    setHistorial(data.historial);
  };

  useEffect(() => {
    obtenerHistorial();
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleString();
  };

  return (
    <div className="app-container">
      <h1 className="title">Calculadora</h1>

      <div className="config-panel">
        <label>Cantidad de números: </label>
        <input
          type="number"
          min="2"
          value={cantidad}
          onChange={(e) => handleCantidadChange(e.target.value)}
        />
      </div>

      <div className="inputs-panel">
        {numeros.map((num, i) => (
          <input
            key={i}
            type="text"
            inputMode="decimal"
            value={num}
            onChange={(e) => handleNumeroChange(i, e.target.value)}
            placeholder={`Número ${i + 1}`}
            className="num-input"
          />
        ))}
      </div>

      <div className="operations-panel">
        <button className="btn primary" onClick={sumar}>
          Sumar
        </button>
        <button className="btn warning" onClick={restar}>
          Restar
        </button>
        <button className="btn success" onClick={multiplicar}>
          Multiplicar
        </button>
        <button className="btn danger" onClick={dividir}>
          Dividir 
        </button>
      </div>

      {resultado !== null && (
        <div className="result-box">
          <span>Resultado: </span>
          <b>{resultado}</b>
        </div>
      )}

      <div className="history-container">
        <h2 className="history-title">Historial</h2>

        <div className="filter-panel">
          <select
            value={filtroOperacion}
            onChange={(e) => setFiltroOperacion(e.target.value)}
          >
            <option value="todas">Todas</option>
            <option value="suma">Suma</option>
            <option value="resta">Resta</option>
            <option value="multiplicacion">Multiplicacion</option>
            <option value="division">Division</option>
          </select>

          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />

          <select value={orden} onChange={(e) => setOrden(e.target.value)}>
            <option value="">Sin orden</option>
            <option value="asc">Ascendente</option>
            <option value="desc">Descendente</option>
          </select>

          <select value={ordenFecha} onChange={(e) => setOrdenFecha(e.target.value)}>
            <option value="">Sin orden fecha</option>
            <option value="asc">Fecha ascendente</option>
            <option value="desc">Fecha descendente</option>
          </select>

          <button className="btn" onClick={obtenerHistorial}>
            Filtrar
          </button>
        </div>

        {historial.length > 0 ? (
          <table className="hist-table">
            <thead>
              <tr>
                <th>Números</th>
                <th>Operación</th>
                <th>Resultado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((op, i) => (
                <tr key={i}>
                  <td>{op.numeros.join(", ")}</td>
                  <td>{op.operacion}</td>
                  <td>{op.resultado}</td>
                  <td>{formatDate(op.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-data">Historial vacio</p>
        )}
      </div>
    </div>
  );
}

export default App;

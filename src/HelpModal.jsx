import React, { useState } from 'react';
import { FaQuestionCircle, FaTimes, FaCode, FaPlay } from 'react-icons/fa';

const ExampleFlows = {
  simple: {
    title: "Flujo Simple",
    description: "Un flujo básico con log y delay",
    nodes: [
      {
        id: "start",
        type: "log",
        params: {
          message: "Iniciando flujo simple"
        }
      },
      {
        id: "wait",
        type: "delay",
        params: {
          seconds: 2
        }
      },
      {
        id: "end",
        type: "log",
        params: {
          message: "Flujo completado después de {{wait.seconds}} segundos"
        }
      }
    ]
  },
  
  apiProcessing: {
    title: "API + Procesamiento con GPT",
    description: "Obtiene datos de una API y los procesa con OpenAI",
    nodes: [
      {
        id: "fetch_data",
        type: "http_request",
        params: {
          url: "https://jsonplaceholder.typicode.com/posts/1",
          method: "GET"
        }
      },
      {
        id: "process_text",
        type: "openai_gpt4_1_nano_instruct_text",
        params: {
          prompt: "Resume el siguiente contenido en una línea",
          input_text: "{{fetch_data.data.body}}"
        }
      },
      {
        id: "log_result",
        type: "log",
        params: {
          message: "Resultado: {{process_text.output}}"
        }
      }
    ]
  },

  imageProcessing: {
    title: "Procesamiento de Imagen",
    description: "Extrae texto de una imagen usando Google Vision",
    nodes: [
      {
        id: "extract_text",
        type: "img_to_text_google_cloud_vision",
        params: {
          img_b64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        }
      },
      {
        id: "process_extracted",
        type: "openai_gpt4_1_nano_instruct_text",
        params: {
          prompt: "Analiza y mejora el siguiente texto extraído",
          input_text: "{{extract_text.text}}"
        }
      },
      {
        id: "final_result",
        type: "log",
        params: {
          message: "Texto procesado: {{process_extracted.output}}"
        }
      }
    ]
  }
};

const ConnectionSyntaxHelp = () => (
  <div style={{ marginBottom: "20px", fontSize: "14px" }}>
    <h4>💡 Sintaxis de Conexiones</h4>
    <div style={{ background: "#f8f9fa", padding: "12px", borderRadius: "6px", border: "1px solid #e9ecef" }}>
      <p><strong>Uso básico:</strong> <code>{"{{nodeId.field}}"}</code></p>
      <p><strong>Ejemplos:</strong></p>
      <ul style={{ margin: "8px 0", paddingLeft: "20px" }}>
        <li><code>{"{{api_call.data}}"}</code> - Todo el objeto data</li>
        <li><code>{"{{api_call.data.title}}"}</code> - Campo específico</li>
        <li><code>{"{{process1.output}}"}</code> - Output de nodo anterior</li>
        <li><code>{"{{delay1.seconds}}"}</code> - Parámetro usado</li>
      </ul>
      <p><strong>Nota:</strong> Las referencias se resuelven automáticamente durante la ejecución.</p>
    </div>
  </div>
);

const NodeDocumentation = ({ availableNodes }) => (
  <div style={{ marginBottom: "20px" }}>
    <h4>📚 Documentación de Nodos</h4>
    {availableNodes.map(node => (
      <details key={node.type} style={{ marginBottom: "12px", background: "#f8f9fa", padding: "8px", borderRadius: "4px" }}>
        <summary style={{ cursor: "pointer", fontWeight: "bold", color: "#495057" }}>
          {node.label} ({node.type})
        </summary>
        <div style={{ marginTop: "8px", fontSize: "13px" }}>
          <p><strong>Descripción:</strong> {node.description}</p>
          {node.paramsSchema && node.paramsSchema.required && (
            <div>
              <strong>Parámetros requeridos:</strong>
              <ul style={{ margin: "4px 0", paddingLeft: "16px" }}>
                {node.paramsSchema.required.map(param => (
                  <li key={param}>
                    <code>{param}</code>
                    {node.paramsSchema.properties && node.paramsSchema.properties[param] && 
                      ` - ${node.paramsSchema.properties[param].description || 'Sin descripción'}`
                    }
                  </li>
                ))}
              </ul>
            </div>
          )}
          {node.outputs && node.outputs.length > 0 && (
            <div>
              <strong>Outputs:</strong>
              <ul style={{ margin: "4px 0", paddingLeft: "16px" }}>
                {node.outputs.map(output => (
                  <li key={output.name}>
                    <code>{output.name}</code> - {output.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>
    ))}
  </div>
);

const HelpModal = ({ isOpen, onClose, availableNodes, onLoadExample }) => {
  const [activeTab, setActiveTab] = useState('syntax');

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        style={{ maxWidth: "90%", width: "800px", maxHeight: "90%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">
            <FaQuestionCircle /> Ayuda y Ejemplos
          </h3>
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div style={{ borderBottom: "1px solid #e0e0e0", marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "16px" }}>
            {[
              { key: 'syntax', label: 'Sintaxis' },
              { key: 'examples', label: 'Ejemplos' },
              { key: 'nodes', label: 'Nodos' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "8px 16px",
                  border: "none",
                  background: activeTab === tab.key ? "#3498db" : "transparent",
                  color: activeTab === tab.key ? "white" : "#666",
                  borderRadius: "4px 4px 0 0",
                  cursor: "pointer",
                  fontWeight: activeTab === tab.key ? "bold" : "normal"
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflow: "auto", maxHeight: "60vh" }}>
          {activeTab === 'syntax' && <ConnectionSyntaxHelp />}
          
          {activeTab === 'examples' && (
            <div>
              <h4>🚀 Flujos de Ejemplo</h4>
              {Object.entries(ExampleFlows).map(([key, example]) => (
                <div key={key} style={{ 
                  marginBottom: "16px", 
                  border: "1px solid #e0e0e0", 
                  borderRadius: "6px", 
                  padding: "16px",
                  background: "#fff"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: "0 0 8px 0", color: "#2c3e50" }}>
                        {example.title}
                      </h5>
                      <p style={{ margin: "0 0 12px 0", color: "#666", fontSize: "14px" }}>
                        {example.description}
                      </p>
                    </div>
                    <button
                      onClick={() => onLoadExample(example.nodes)}
                      style={{
                        background: "#27ae60",
                        color: "white",
                        border: "none",
                        padding: "8px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px"
                      }}
                    >
                      <FaPlay /> Cargar
                    </button>
                  </div>
                  <details style={{ fontSize: "13px" }}>
                    <summary style={{ cursor: "pointer", color: "#666" }}>
                      <FaCode /> Ver JSON
                    </summary>
                    <pre style={{ 
                      background: "#f8f9fa", 
                      padding: "12px", 
                      borderRadius: "4px", 
                      marginTop: "8px",
                      overflow: "auto",
                      fontSize: "12px"
                    }}>
                      {JSON.stringify({ description: example.description, nodes: example.nodes }, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'nodes' && <NodeDocumentation availableNodes={availableNodes} />}
        </div>
      </div>
    </div>
  );
};

export default HelpModal;

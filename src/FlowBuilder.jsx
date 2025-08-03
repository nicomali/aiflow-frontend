import React, { useCallback, useState, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Handle,
  Position
} from "reactflow";
import axios from "axios";
import { 
  FaPlay, 
  FaSave, 
  FaFolderOpen, 
  FaTrash, 
  FaDownload,
  FaTimes,
  FaPlus,
  FaMinus,
  FaSpinner,
  FaInfoCircle,
  FaQuestionCircle,
  FaUpload
} from "react-icons/fa";
import HelpModal from "./HelpModal";
import "reactflow/dist/style.css";
import "./FlowBuilder.css";

const API_BASE_URL = "http://localhost:3000";

// Componente personalizado para nodos
const CustomNode = ({ data, selected }) => {
  const getNodeColor = (type) => {
    const colors = {
      log: "#27ae60",
      delay: "#f39c12", 
      http_request: "#8e44ad",
      openai_gpt4_1_nano_instruct_text: "#e74c3c",
      img_to_text_google_cloud_vision: "#16a085",
      pdf_b64_to_text_google_cloud_vision: "#d35400",
      default: "#3498db"
    };
    return colors[type] || colors.default;
  };

  return (
    <div 
      style={{
        background: getNodeColor(data.type),
        color: "white",
        padding: "12px 16px",
        borderRadius: "8px",
        minWidth: "150px",
        textAlign: "center",
        fontWeight: "600",
        fontSize: "14px",
        border: selected ? "3px solid #fff" : "2px solid rgba(255,255,255,0.3)",
        boxShadow: selected ? "0 0 0 3px rgba(52, 152, 219, 0.3)" : "0 2px 8px rgba(0,0,0,0.15)"
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: "#fff" }} />
      <div>{data.label}</div>
      <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "4px" }}>
        {data.type}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: "#fff" }} />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const initialNodes = [];
const initialEdges = [];

export default function FlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState(null);
  const [availableNodes, setAvailableNodes] = useState([]);
  const [executionResult, setExecutionResult] = useState(null);
  const [executionStatus, setExecutionStatus] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Cargar nodos disponibles del backend
  useEffect(() => {
    const fetchAvailableNodes = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/nodes`);
        setAvailableNodes(response.data.nodes);
      } catch (error) {
        console.error("Error fetching available nodes:", error);
        setExecutionStatus("Error al cargar nodos disponibles");
      }
    };

    fetchAvailableNodes();
  }, []);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = (nodeType) => {
    const nodeInfo = availableNodes.find(n => n.type === nodeType);
    const id = `${nodeType}_${Date.now()}`;
    const newNode = {
      id,
      type: "custom",
      position: { 
        x: Math.random() * 300 + 100, 
        y: Math.random() * 300 + 100 
      },
      data: { 
        label: nodeInfo ? nodeInfo.label : nodeType,
        type: nodeType,
        params: {}
      }
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const deleteSelectedNode = () => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
      setEdges((eds) => eds.filter((e) => 
        e.source !== selectedNode.id && e.target !== selectedNode.id
      ));
      setSelectedNode(null);
    }
  };

  const clearFlow = () => {
    if (confirm("¿Estás seguro de que quieres limpiar todo el flujo?")) {
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);
      setExecutionResult(null);
      setExecutionStatus(null);
    }
  };

  const runFlow = async () => {
    if (nodes.length === 0) {
      setExecutionStatus("No hay nodos para ejecutar");
      return;
    }

    setLoading(true);
    setExecutionStatus("Ejecutando flujo...");
    
    const executionNodes = nodes.map((node) => ({
      id: node.id,
      type: node.data.type,
      params: node.data.params || {}
    }));

    try {
      const response = await axios.post(`${API_BASE_URL}/execute`, {
        description: "Flujo ejecutado desde el frontend",
        nodes: executionNodes
      });
      
      setExecutionResult(response.data);
      setExecutionStatus("Flujo ejecutado exitosamente");
      setShowResultModal(true);
    } catch (error) {
      console.error("Error executing flow:", error);
      const errorMessage = error.response?.data?.error || error.message;
      setExecutionResult({ error: errorMessage });
      setExecutionStatus(`Error: ${errorMessage}`);
      setShowResultModal(true);
    } finally {
      setLoading(false);
    }
  };

  const saveFlow = () => {
    const flowData = {
      nodes,
      edges,
      timestamp: new Date().toISOString(),
      description: "Flujo guardado desde el frontend"
    };
    localStorage.setItem("mvp_automator_flow", JSON.stringify(flowData));
    setExecutionStatus("Flujo guardado exitosamente");
    setTimeout(() => setExecutionStatus(null), 3000);
  };

  const loadFlow = () => {
    const saved = localStorage.getItem("mvp_automator_flow");
    if (saved) {
      try {
        const flowData = JSON.parse(saved);
        setNodes(flowData.nodes || []);
        setEdges(flowData.edges || []);
        setSelectedNode(null);
        setExecutionStatus("Flujo cargado exitosamente");
        setTimeout(() => setExecutionStatus(null), 3000);
      } catch (error) {
        setExecutionStatus("Error al cargar el flujo");
      }
    } else {
      setExecutionStatus("No hay flujo guardado");
    }
  };

  const exportFlow = () => {
    const flowData = {
      description: "Flujo exportado desde MVP Automator",
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.data.type,
        params: node.data.params || {}
      }))
    };
    
    const dataStr = JSON.stringify(flowData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `mvp_automator_flow_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importFlow = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const flowData = JSON.parse(e.target.result);
            if (flowData.nodes && Array.isArray(flowData.nodes)) {
              loadExampleFlow(flowData.nodes);
              setExecutionStatus("Flujo importado exitosamente");
              setTimeout(() => setExecutionStatus(null), 3000);
            } else {
              setExecutionStatus("Error: Formato de archivo inválido");
            }
          } catch (error) {
            setExecutionStatus("Error: No se pudo leer el archivo JSON");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const loadExampleFlow = (exampleNodes) => {
    // Limpiar flujo actual
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    
    // Convertir nodos de ejemplo a nodos de ReactFlow
    const reactFlowNodes = exampleNodes.map((node, index) => {
      const nodeInfo = availableNodes.find(n => n.type === node.type);
      return {
        id: node.id,
        type: "custom",
        position: { 
          x: 100 + (index % 3) * 200, 
          y: 100 + Math.floor(index / 3) * 150 
        },
        data: { 
          label: nodeInfo ? nodeInfo.label : node.type,
          type: node.type,
          params: node.params || {}
        }
      };
    });
    
    // Crear conexiones automáticas entre nodos secuenciales
    const reactFlowEdges = [];
    for (let i = 0; i < reactFlowNodes.length - 1; i++) {
      reactFlowEdges.push({
        id: `edge-${i}`,
        source: reactFlowNodes[i].id,
        target: reactFlowNodes[i + 1].id,
        type: 'default'
      });
    }
    
    setNodes(reactFlowNodes);
    setEdges(reactFlowEdges);
    setShowHelpModal(false);
  };

  const handleParamChange = (key, value) => {
    if (!selectedNode) return;
    
    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              data: {
                ...node.data,
                params: { ...node.data.params, [key]: value }
              }
            }
          : node
      )
    );
    
    // Actualizar el nodo seleccionado
    setSelectedNode(prev => ({
      ...prev,
      data: {
        ...prev.data,
        params: { ...prev.data.params, [key]: value }
      }
    }));
  };

  const handleParamDelete = (key) => {
    if (!selectedNode) return;
    
    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              data: {
                ...node.data,
                params: Object.fromEntries(
                  Object.entries(node.data.params || {}).filter(([k]) => k !== key)
                )
              }
            }
          : node
      )
    );
    
    // Actualizar el nodo seleccionado
    setSelectedNode(prev => ({
      ...prev,
      data: {
        ...prev.data,
        params: Object.fromEntries(
          Object.entries(prev.data.params || {}).filter(([k]) => k !== key)
        )
      }
    }));
  };

  const handleParamAdd = (e) => {
    e.preventDefault();
    const form = e.target;
    const key = form.paramKey.value.trim();
    const value = form.paramValue.value;
    if (!key) return;
    
    handleParamChange(key, value);
    form.reset();
  };

  const getNodeSchema = (nodeType) => {
    return availableNodes.find(n => n.type === nodeType);
  };

  const renderParameterInput = (key, value, schema) => {
    // Detectar si es un campo que puede contener texto largo
    const isLongText = key.includes('text') || key.includes('prompt') || 
                      key.includes('message') || key.includes('b64');
    
    if (isLongText) {
      return (
        <textarea
          className="param-textarea"
          value={value || ""}
          onChange={(e) => handleParamChange(key, e.target.value)}
          placeholder={`Ingrese ${key}...`}
        />
      );
    }
    
    return (
      <input
        className="param-input"
        type={typeof value === 'number' ? 'number' : 'text'}
        value={value || ""}
        onChange={(e) => {
          const newValue = e.target.type === 'number' ? 
            (e.target.value === '' ? '' : Number(e.target.value)) : 
            e.target.value;
          handleParamChange(key, newValue);
        }}
        placeholder={`Ingrese ${key}...`}
      />
    );
  };

  // Manejo de teclas
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Delete" && selectedNode) {
        deleteSelectedNode();
      }
      if (e.key === "Escape") {
        setSelectedNode(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedNode]);

  const selectedNodeSchema = selectedNode ? getNodeSchema(selectedNode.data.type) : null;

  return (
    <div className="flow-builder">
      <div className="flow-canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => setSelectedNode(node)}
          onPaneClick={() => setSelectedNode(null)}
          nodeTypes={nodeTypes}
          fitView
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        >
          <Controls />
          <MiniMap 
            nodeColor={(node) => {
              const colors = {
                log: "#27ae60",
                delay: "#f39c12", 
                http_request: "#8e44ad",
                openai_gpt4_1_nano_instruct_text: "#e74c3c",
                img_to_text_google_cloud_vision: "#16a085",
                pdf_b64_to_text_google_cloud_vision: "#d35400"
              };
              return colors[node.data?.type] || "#3498db";
            }}
          />
          <Background />
        </ReactFlow>
      </div>

      <div className="sidebar">
        <h3>MVP Automator</h3>
        
        {/* Información de conexiones */}
        <div className="connection-info">
          <h5><FaInfoCircle /> Conexiones entre nodos</h5>
          <div>Use la sintaxis:</div>
          <div className="connection-example">{"{{nodeId.field}}"}</div>
          <div>Ejemplos:</div>
          <div className="connection-example">{"{{api_call.data}}"}</div>
          <div className="connection-example">{"{{process1.output}}"}</div>
        </div>

        {/* Botones de nodos */}
        <h4>Agregar Nodos</h4>
        <div className="node-buttons">
          {availableNodes.map((nodeType) => (
            <button
              key={nodeType.type}
              className={`node-button ${nodeType.type}`}
              onClick={() => addNode(nodeType.type)}
              title={nodeType.description}
            >
              <span>{nodeType.label}</span>
            </button>
          ))}
        </div>

        {/* Botones de control */}
        <h4>Controles</h4>
        <div className="control-buttons">
          <button 
            className="control-button execute-button" 
            onClick={runFlow}
            disabled={loading || nodes.length === 0}
          >
            {loading ? <FaSpinner className="loading-spinner" /> : <FaPlay />}
            {loading ? "Ejecutando..." : "Ejecutar Flujo"}
          </button>
          
          <button className="control-button save-button" onClick={saveFlow}>
            <FaSave /> Guardar
          </button>
          
          <button className="control-button load-button" onClick={loadFlow}>
            <FaFolderOpen /> Cargar
          </button>
          
          <button className="control-button export-button" onClick={exportFlow}>
            <FaDownload /> Exportar JSON
          </button>
          
          <button className="control-button load-button" onClick={importFlow}>
            <FaUpload /> Importar JSON
          </button>

          <button 
            className="control-button save-button" 
            onClick={() => setShowHelpModal(true)}
          >
            <FaQuestionCircle /> Ayuda
          </button>
          
          <button className="control-button clear-button" onClick={clearFlow}>
            <FaTrash /> Limpiar Todo
          </button>
        </div>

        {/* Estado de ejecución */}
        {executionStatus && (
          <div className={`execution-status ${
            executionStatus.includes("Error") ? "error" :
            executionStatus.includes("Ejecutando") ? "running" : "success"
          }`}>
            {executionStatus}
          </div>
        )}

        {/* Editor de nodo seleccionado */}
        {selectedNode && (
          <div className="node-editor">
            <h4>
              <span>Nodo: {selectedNode.id}</span>
              <button 
                className="param-delete-button"
                onClick={deleteSelectedNode}
                title="Eliminar nodo (Delete)"
              >
                <FaTrash />
              </button>
            </h4>
            
            {selectedNodeSchema && (
              <div style={{ marginBottom: "12px", fontSize: "13px", color: "#6c757d" }}>
                {selectedNodeSchema.description}
              </div>
            )}

            <ul className="param-list">
              {Object.entries(selectedNode.data.params || {}).map(([key, value]) => (
                <li key={key} className="param-item">
                  <div className="param-label">
                    {key}
                    <button
                      className="param-delete-button"
                      onClick={() => handleParamDelete(key)}
                      title="Eliminar parámetro"
                    >
                      <FaMinus />
                    </button>
                  </div>
                  {renderParameterInput(key, value, selectedNodeSchema)}
                </li>
              ))}
            </ul>

            <form onSubmit={handleParamAdd} className="param-add-form">
              <input
                name="paramKey"
                placeholder="Nombre del parámetro"
                className="param-add-input"
                required
              />
              <input
                name="paramValue"
                placeholder="Valor"
                className="param-add-input"
              />
              <button type="submit" className="param-add-button">
                <FaPlus />
              </button>
            </form>

            {/* Mostrar schema de parámetros requeridos */}
            {selectedNodeSchema && selectedNodeSchema.paramsSchema && (
              <div style={{ marginTop: "16px", fontSize: "12px", color: "#6c757d" }}>
                <strong>Parámetros requeridos:</strong>
                <ul style={{ margin: "4px 0", paddingLeft: "16px" }}>
                  {selectedNodeSchema.paramsSchema.required?.map(param => (
                    <li key={param}>{param}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de resultados */}
      {showResultModal && (
        <div className="modal-overlay" onClick={() => setShowResultModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {executionResult?.error ? "Error de Ejecución" : "Resultado de Ejecución"}
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowResultModal(false)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="result-content">
              {JSON.stringify(executionResult, null, 2)}
            </div>
          </div>
        </div>
      )}

      {/* Modal de ayuda */}
      <HelpModal 
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        availableNodes={availableNodes}
        onLoadExample={loadExampleFlow}
      />
    </div>
  );
}

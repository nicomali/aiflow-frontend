# MVP Automator Frontend

Interfaz visual para el sistema de automatización MVP Automator. Permite crear, editar y ejecutar flujos de automatización de manera intuitiva mediante un editor de nodos visual.

## 🚀 Características

### Editor Visual de Flujos
- **Interfaz de arrastrar y soltar**: Construye flujos visualmente con ReactFlow
- **Nodos personalizados**: Cada tipo de nodo tiene su color y estilo único
- **Conexiones visuales**: Conecta nodos para definir el orden de ejecución
- **Editor de parámetros**: Edita parámetros de nodos en tiempo real

### Tipos de Nodos Soportados
1. **Logger (`log`)**: Imprime mensajes en el log
2. **Delay (`delay`)**: Espera una cantidad específica de segundos
3. **HTTP Request (`http_request`)**: Realiza peticiones HTTP (GET, POST, PUT, DELETE, PATCH)
4. **OpenAI GPT (`openai_gpt4_1_nano_instruct_text`)**: Procesa texto con GPT-4.1-nano
5. **Imagen a Texto (`img_to_text_google_cloud_vision`)**: Extrae texto de imágenes usando Google Vision
6. **PDF a Texto (`pdf_b64_to_text_google_cloud_vision`)**: Extrae texto de PDFs usando Google Vision

### Sistema de Referencias
- **Sintaxis `{{nodeId.field}}`**: Referencia outputs de nodos anteriores
- **Resolución automática**: Las referencias se resuelven durante la ejecución
- **Ejemplos**:
  - `{{api_call.data.title}}` - Accede a un campo específico
  - `{{process1.output}}` - Usa el output de un nodo anterior
  - `{{delay1.seconds}}` - Referencia parámetros usados

### Funcionalidades de Gestión
- **Guardar/Cargar**: Persiste flujos en localStorage
- **Exportar/Importar JSON**: Comparte flujos en formato JSON
- **Ejemplos predefinidos**: Carga flujos de ejemplo para aprender
- **Ejecución en tiempo real**: Ejecuta flujos y ve resultados inmediatamente

## 🛠 Instalación y Configuración

### Prerequisitos
- Node.js 16+ 
- Backend MVP Automator ejecutándose en puerto 3000

### Instalación
```bash
# Navegar al directorio frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

### Configuración del Backend
Asegúrate de que el backend esté ejecutándose:
```bash
# En el directorio backend
cd ../backend
npm start
```

## 🎯 Uso

### Crear un Flujo Básico
1. **Agregar Nodos**: Haz clic en los botones de nodos en la barra lateral
2. **Conectar Nodos**: Arrastra desde el punto de salida (abajo) al punto de entrada (arriba)
3. **Configurar Parámetros**: Selecciona un nodo y edita sus parámetros
4. **Ejecutar**: Haz clic en "Ejecutar Flujo" para ver los resultados

### Usar Referencias
Para conectar datos entre nodos, usa la sintaxis `{{nodeId.field}}`:

```json
{
  "id": "process_text",
  "type": "openai_gpt4_1_nano_instruct_text",
  "params": {
    "prompt": "Resume el siguiente texto",
    "input_text": "{{api_call.data.body}}"
  }
}
```

### Ejemplos Disponibles
El modal de ayuda incluye varios flujos de ejemplo:

#### Flujo Simple
- Log de inicio → Delay → Log de finalización

#### API + Procesamiento
- HTTP Request → Procesamiento GPT → Log resultado

#### Procesamiento de Imagen
- Extracción de texto → Procesamiento GPT → Log resultado

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── FlowBuilder.jsx      # Componente principal del editor
│   ├── FlowBuilder.css      # Estilos del editor
│   ├── HelpModal.jsx        # Modal de ayuda y ejemplos
│   └── main.jsx            # Punto de entrada de React
├── index.html              # HTML base
├── package.json           # Dependencias y scripts
└── vite.config.js         # Configuración de Vite
```

## 🔧 Tecnologías Utilizadas

- **React 18**: Framework principal
- **ReactFlow 11**: Editor de nodos visual
- **Axios**: Cliente HTTP para comunicación con backend
- **React Icons**: Iconografía
- **Vite**: Herramienta de desarrollo y build

## 🎨 Personalización

### Agregar Nuevos Tipos de Nodos
Los nodos se cargan dinámicamente desde el backend. Para agregar un nuevo tipo:

1. Crea el nodo en el backend (`/backend/nodes/`)
2. El frontend lo detectará automáticamente
3. Opcionalmente, agrega un color específico en `CustomNode`

### Personalizar Estilos
Edita `FlowBuilder.css` para modificar:
- Colores de nodos
- Estilos de la interfaz
- Animaciones y transiciones

### Agregar Ejemplos
Modifica `HelpModal.jsx` para agregar nuevos flujos de ejemplo en el objeto `ExampleFlows`.

## 🚀 Build para Producción

```bash
# Crear build optimizado
npm run build

# Previsualizar build
npm run preview
```

Los archivos optimizados se generan en el directorio `dist/`.

## 🔗 Integración con Backend

El frontend se comunica con el backend através de:

- **GET /nodes**: Obtiene tipos de nodos disponibles
- **POST /execute**: Ejecuta flujos
- **GET /**: Información general de la API

La configuración del proxy en `vite.config.js` permite desarrollo sin CORS.

## 🐛 Solución de Problemas

### Backend No Disponible
- Verifica que el backend esté ejecutándose en puerto 3000
- Revisa la consola del navegador para errores de red

### Nodos No Cargan
- Verifica la respuesta del endpoint `/nodes`
- Revisa que todos los nodos del backend tengan metadata válida

### Referencias No Funcionan
- Verifica la sintaxis `{{nodeId.field}}`
- Asegúrate de que el nodo referenciado existe y se ejecute antes

## 📝 Notas de Desarrollo

- Los nodos se actualizan automáticamente cuando cambias parámetros
- Las conexiones visuales no afectan el orden de ejecución (determinado por el array de nodos)
- Los datos se persisten en localStorage automáticamente
- El sistema es completamente reactivo y actualiza la UI en tiempo real

## 🤝 Contribuir

Para contribuir al proyecto:

1. Haz fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Haz commit de tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Haz push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

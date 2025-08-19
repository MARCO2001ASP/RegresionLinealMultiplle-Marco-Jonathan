// Aplicación de Regresión Lineal Múltiple

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
  // Variables globales
  let data = null; // Almacenará los datos cargados
  let headers = []; // Almacenará los encabezados del archivo
  let regressionResults = null; // Almacenará los resultados de la regresión
  
  // Variables para los gráficos
  let predictedVsActualChart = null;
  let residualsChart = null;
  let linearityChart = null;
  let normalityChart = null;
  let homoscedasticityChart = null;
  
  // Navegación por pestañas
  const tabs = document.querySelectorAll('.nav-tab');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // Configurar eventos para las pestañas
  tabs.forEach(tab => {
    tab.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Remover clase active de todas las pestañas y contenidos
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      
      // Agregar clase active a la pestaña clickeada
      this.classList.add('active');
      
      // Mostrar el contenido correspondiente
      const tabId = this.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');
    });
  });
  
  // Manejo de carga de archivos
  const fileInput = document.getElementById('fileInput');
  const dataPreviewContainer = document.getElementById('dataPreviewContainer');
  const noDataMessage = document.getElementById('noDataMessage');
  const tableHeader = document.getElementById('tableHeader');
  const tableBody = document.getElementById('tableBody');
  const rowCount = document.getElementById('rowCount');
  const resetDataBtn = document.getElementById('resetDataBtn');
  const proceedToVariablesBtn = document.getElementById('proceedToVariablesBtn');
  
  // Evento para cuando se selecciona un archivo
  fileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const content = e.target.result;
      parseCSV(content); // Procesar el archivo CSV
    };
    reader.readAsText(file);
  });
  
  // Configurar zona de arrastrar y soltar
  const dropZone = document.querySelector('.border-dashed');
  
  dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropZone.classList.add('bg-gray-200');
  });
  
  dropZone.addEventListener('dragleave', function() {
    dropZone.classList.remove('bg-gray-200');
  });
  
  dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropZone.classList.remove('bg-gray-200');
    
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const content = e.target.result;
        parseCSV(content);
      };
      reader.readAsText(file);
    }
  });
  
  // Botón para resetear los datos
  resetDataBtn.addEventListener('click', function() {
    data = null;
    headers = [];
    fileInput.value = '';
    dataPreviewContainer.classList.add('hidden');
    noDataMessage.classList.remove('hidden');
    
    // Limpiar selección de variables
    document.getElementById('noDataForVariables').classList.remove('hidden');
    document.getElementById('variableSelectionContainer').classList.add('hidden');
    
    // Limpiar resultados
    document.getElementById('noResultsMessage').classList.remove('hidden');
    document.getElementById('resultsContainer').classList.add('hidden');
    
    // Limpiar supuestos
    document.getElementById('noAssumptionsData').classList.remove('hidden');
    document.getElementById('assumptionsContainer').classList.add('hidden');
  });
  
  // Botón para continuar a selección de variables
  proceedToVariablesBtn.addEventListener('click', function() {
    // Cambiar a la pestaña de variables
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    document.querySelector('[data-tab="variables"]').classList.add('active');
    document.getElementById('variables').classList.add('active');
    
    populateVariableSelectors(); // Llenar los selectores de variables
  });
  
  // Función para parsear archivo CSV
  function parseCSV(content) {
    // Dividir por líneas y filtrar líneas vacías
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
    
    // Detectar delimitador (coma o punto y coma)
    const firstLine = lines[0];
    const delimiter = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
    
    // Obtener encabezados
    headers = firstLine.split(delimiter).map(header => header.trim());
    
    // Parsear datos
    data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(delimiter).map(value => value.trim());
      if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
          // Convertir a número si es posible
          const value = values[index];
          row[header] = isNaN(value) ? value : parseFloat(value);
        });
        data.push(row);
      }
    }
    
    // Mostrar vista previa
    displayDataPreview();
    populateVariableSelectors();
  }
  
  // Función para mostrar vista previa de los datos
  function displayDataPreview(maxRows = 5) {
    if (!data || data.length === 0) {
      return;
    }
    
    // Limpiar contenido previo
    tableHeader.innerHTML = '';
    tableBody.innerHTML = '';
    
    // Agregar encabezados
    headers.forEach(header => {
      const th = document.createElement('th');
      th.className = 'py-2 px-4 border-b text-left';
      th.textContent = header;
      tableHeader.appendChild(th);
    });
    
    // Agregar filas (limitado a maxRows)
    const rowsToShow = Math.min(maxRows, data.length);
    for (let i = 0; i < rowsToShow; i++) {
      const tr = document.createElement('tr');
      headers.forEach(header => {
        const td = document.createElement('td');
        td.className = 'py-2 px-4 border-b';
        td.textContent = data[i][header];
        tr.appendChild(td);
      });
      tableBody.appendChild(tr);
    }
    
    // Actualizar contador de filas
    rowCount.textContent = `Mostrando ${rowsToShow} de ${data.length} filas`;
    
    // Mostrar contenedor de vista previa
    dataPreviewContainer.classList.remove('hidden');
    noDataMessage.classList.add('hidden');
  }
  
  // Función para llenar los selectores de variables
  function populateVariableSelectors() {
    if (!data || data.length === 0) {
      document.getElementById('noDataForVariables').classList.remove('hidden');
      document.getElementById('variableSelectionContainer').classList.add('hidden');
      return;
    }
    
    document.getElementById('noDataForVariables').classList.add('hidden');
    document.getElementById('variableSelectionContainer').classList.remove('hidden');
    
    // Llenar checkboxes de variables independientes
    const independentVarsContainer = document.getElementById('independentVarsContainer');
    independentVarsContainer.innerHTML = '';
    
    headers.forEach(header => {
      const checkboxDiv = document.createElement('div');
      checkboxDiv.className = 'flex items-center mb-2';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `var-${header}`;
      checkbox.value = header;
      checkbox.className = 'form-checkbox h-4 w-4 text-indigo-600 transition duration-150 ease-in-out';
      
      const label = document.createElement('label');
      label.htmlFor = `var-${header}`;
      label.className = 'ml-2 text-sm text-gray-700';
      label.textContent = header;
      
      checkboxDiv.appendChild(checkbox);
      checkboxDiv.appendChild(label);
      independentVarsContainer.appendChild(checkboxDiv);
    });
    
    // Llenar selector de variable dependiente
    const dependentVarSelect = document.getElementById('dependentVarSelect');
    dependentVarSelect.innerHTML = '<option value="">Selecciona una variable</option>';
    
    headers.forEach(header => {
      const option = document.createElement('option');
      option.value = header;
      option.textContent = header;
      dependentVarSelect.appendChild(option);
    });
    
    // Configurar botones de seleccionar/deseleccionar todos
    document.getElementById('selectAllVars').addEventListener('click', function() {
      const checkboxes = independentVarsContainer.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => cb.checked = true);
    });
    
    document.getElementById('deselectAllVars').addEventListener('click', function() {
      const checkboxes = independentVarsContainer.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(cb => cb.checked = false);
    });
  }
  
  // Botón para ejecutar la regresión
  document.getElementById('runRegressionBtn').addEventListener('click', function() {
    const dependentVar = document.getElementById('dependentVarSelect').value;
    const independentVarsContainer = document.getElementById('independentVarsContainer');
    const checkboxes = independentVarsContainer.querySelectorAll('input[type="checkbox"]:checked');
    
    if (!dependentVar) {
      alert('Por favor, selecciona una variable objetivo (Y).');
      return;
    }
    
    if (checkboxes.length === 0) {
      alert('Por favor, selecciona al menos una variable predictora (X).');
      return;
    }
    
    const independentVars = Array.from(checkboxes).map(cb => cb.value);
    
    // Verificar que la variable dependiente no sea también independiente
    if (independentVars.includes(dependentVar)) {
      alert('La variable objetivo (Y) no puede ser también una variable predictora (X).');
      return;
    }
    
    // Ejecutar regresión
    runMultipleLinearRegression(dependentVar, independentVars);
  });
  
  // Función para realizar la regresión lineal múltiple
  function runMultipleLinearRegression(dependentVar, independentVars) {
    // Extraer datos X e Y
    const X = data.map(row => {
      return independentVars.map(varName => row[varName]);
    });
    const y = data.map(row => row[dependentVar]);
    
    try {
      // Crear matriz X con columna de intercepto (unos)
      const X_matrix = X.map(row => [1, ...row]);
      
      // Calcular coeficientes usando la ecuación normal: β = (X'X)^(-1)X'y
      const X_transpose = math.transpose(X_matrix);
      const X_transpose_X = math.multiply(X_transpose, X_matrix);
      const X_transpose_X_inverse = math.inv(X_transpose_X);
      const X_transpose_y = math.multiply(X_transpose, y);
      const beta = math.multiply(X_transpose_X_inverse, X_transpose_y);
      
      // Extraer intercepto y coeficientes
      const intercept = beta[0];
      const coefficients = beta.slice(1);
      
      // Crear objeto del modelo
      const model = {
        intercept: intercept,
        coefficients: coefficients,
        dependentVar: dependentVar,
        independentVars: independentVars,
        data: data,
        X: X,
        y: y
      };
      
      // Calcular valores predichos
      const predicted = X.map((row, i) => {
        return row.reduce((acc, val, j) => acc + val * model.coefficients[j], model.intercept);
      });
      
      // Calcular residuos
      const residuals = y.map((actual, i) => actual - predicted[i]);
      
      // Calcular R-cuadrado
      const meanY = ss.mean(y);
      const totalSumOfSquares = y.reduce((acc, val) => acc + Math.pow(val - meanY, 2), 0);
      const residualSumOfSquares = residuals.reduce((acc, val) => acc + Math.pow(val, 2), 0);
      const rSquared = 1 - (residualSumOfSquares / totalSumOfSquares);
      
      // Calcular R-cuadrado ajustado
      const n = y.length;
      const p = independentVars.length;
      const adjustedRSquared = 1 - ((1 - rSquared) * (n - 1) / (n - p - 1));
      
      // Calcular error estándar de estimación
      const standardError = Math.sqrt(residualSumOfSquares / (n - p - 1));
      
      // Calcular errores estándar para coeficientes
      const coefStdErrors = Array(p + 1).fill(0).map((_, i) => {
        return Math.sqrt(standardError * standardError * X_transpose_X_inverse[i][i]);
      });
      
      // Calcular valores t
      const tValues = [model.intercept, ...model.coefficients].map((coef, i) => coef / coefStdErrors[i]);
      
      // Calcular matriz de correlación
      const correlationMatrix = [];
      for (let i = 0; i < independentVars.length; i++) {
        const row = [];
        for (let j = 0; j < independentVars.length; j++) {
          const col1 = X.map(row => row[i]);
          const col2 = X.map(row => row[j]);
          row.push(ss.sampleCorrelation(col1, col2));
        }
        correlationMatrix.push(row);
      }
      
      // Almacenar resultados
      regressionResults = {
        model: model,
        predicted: predicted,
        residuals: residuals,
        rSquared: rSquared,
        adjustedRSquared: adjustedRSquared,
        standardError: standardError,
        coefStdErrors: coefStdErrors,
        tValues: tValues,
        correlationMatrix: correlationMatrix
      };
      
      // Mostrar resultados
      displayRegressionResults();
      
      // Cambiar a pestaña de resultados
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      
      document.querySelector('[data-tab="results"]').classList.add('active');
      document.getElementById('results').classList.add('active');
      
    } catch (error) {
      console.error('Error en la regresión:', error);
      alert('Error al ejecutar la regresión. Verifica tus datos e inténtalo de nuevo.');
    }
  }
  
  // Función para mostrar los resultados de la regresión
  function displayRegressionResults() {
    if (!regressionResults) return;
    
    document.getElementById('noResultsMessage').classList.add('hidden');
    document.getElementById('resultsContainer').classList.remove('hidden');
    
    // Mostrar estadísticas de resumen
    document.getElementById('r2Value').textContent = regressionResults.rSquared.toFixed(4);
    document.getElementById('adjustedR2Value').textContent = regressionResults.adjustedRSquared.toFixed(4);
    document.getElementById('stdErrorValue').textContent = regressionResults.standardError.toFixed(4);
    
    // Mostrar tabla de coeficientes
    const coefficientsTableBody = document.getElementById('coefficientsTableBody');
    coefficientsTableBody.innerHTML = '';
    
    // Fila para el intercepto
    const interceptRow = document.createElement('tr');
    interceptRow.innerHTML = `
      <td class="py-2 px-4 border-b font-medium">Intercepto</td>
      <td class="py-2 px-4 border-b text-right">${regressionResults.model.intercept.toFixed(4)}</td>
      <td class="py-2 px-4 border-b text-right">${regressionResults.coefStdErrors[0].toFixed(4)}</td>
      <td class="py-2 px-4 border-b text-right">${regressionResults.tValues[0].toFixed(4)}</td>
      <td class="py-2 px-4 border-b text-right">${calculatePValue(regressionResults.tValues[0], regressionResults.model.y.length - regressionResults.model.independentVars.length - 1)}</td>
    `;
    coefficientsTableBody.appendChild(interceptRow);
    
    // Filas para los coeficientes
    regressionResults.model.independentVars.forEach((varName, i) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="py-2 px-4 border-b font-medium">${varName}</td>
        <td class="py-2 px-4 border-b text-right">${regressionResults.model.coefficients[i].toFixed(4)}</td>
        <td class="py-2 px-4 border-b text-right">${regressionResults.coefStdErrors[i+1].toFixed(4)}</td>
        <td class="py-2 px-4 border-b text-right">${regressionResults.tValues[i+1].toFixed(4)}</td>
        <td class="py-2 px-4 border-b text-right">${calculatePValue(regressionResults.tValues[i+1], regressionResults.model.y.length - regressionResults.model.independentVars.length - 1)}</td>
      `;
      coefficientsTableBody.appendChild(row);
    });
    
    // Crear gráficos
    createPredictedVsActualChart();
    createResidualsChart();
    
    // Generar interpretación
    generateModelInterpretation();
    
    // Configurar botón de descarga
    document.getElementById('downloadReportBtn').addEventListener('click', downloadReport);
    
    // Actualizar pestaña de supuestos
    displayAssumptionsAnalysis();
  }
  
  // Función para calcular valores p (simplificada)
  function calculatePValue(tValue, degreesOfFreedom) {
    const absT = Math.abs(tValue);
    
    // Aproximación simplificada del valor p
    if (absT > 3.5) return "< 0.001";
    if (absT > 2.95) return "< 0.005";
    if (absT > 2.58) return "< 0.01";
    if (absT > 1.96) return "< 0.05";
    if (absT > 1.65) return "< 0.10";
    return "> 0.10";
  }
  
  // Función para crear gráfico de valores predichos vs reales
  function createPredictedVsActualChart() {
    const ctx = document.getElementById('predictedVsActualChart').getContext('2d');
    
    // Limpiar gráfico anterior
    if (predictedVsActualChart) {
      predictedVsActualChart.destroy();
    }
    
    // Crear puntos de datos
    const dataPoints = regressionResults.model.y.map((actual, i) => ({
      x: regressionResults.predicted[i],
      y: actual
    }));
    
    // Encontrar valores mínimos y máximos para la línea diagonal
    const allValues = [...regressionResults.model.y, ...regressionResults.predicted];
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    
    // Crear gráfico
    predictedVsActualChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Datos',
          data: dataPoints,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
          pointRadius: 5,
          pointHoverRadius: 7
        }, {
          label: 'Línea de perfecta predicción',
          data: [
            { x: minVal, y: minVal },
            { x: maxVal, y: maxVal }
          ],
          type: 'line',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Valores Predichos'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Valores Reales'
            }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                return `Real: ${context.parsed.y.toFixed(2)}, Predicho: ${context.parsed.x.toFixed(2)}`;
              }
            }
          }
        }
      }
    });
  }
  
  // Función para crear gráfico de residuos
  function createResidualsChart() {
    const ctx = document.getElementById('residualsChart').getContext('2d');
    
    // Limpiar gráfico anterior
    if (residualsChart) {
      residualsChart.destroy();
    }
    
    // Crear puntos de datos
    const dataPoints = regressionResults.predicted.map((predicted, i) => ({
      x: predicted,
      y: regressionResults.residuals[i]
    }));
    
    // Crear gráfico
    residualsChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Residuos',
          data: dataPoints,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
          pointRadius: 5,
          pointHoverRadius: 7
        }, {
          label: 'Línea de referencia (y=0)',
          data: [
            { x: Math.min(...regressionResults.predicted), y: 0 },
            { x: Math.max(...regressionResults.predicted), y: 0 }
          ],
          type: 'line',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Valores Predichos'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Residuos'
            }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                return `Predicho: ${context.parsed.x.toFixed(2)}, Residuo: ${context.parsed.y.toFixed(2)}`;
              }
            }
          }
        }
      }
    });
  }
  
  // Función para generar interpretación del modelo
  function generateModelInterpretation() {
    if (!regressionResults) return;
    
    const modelInterpretation = document.getElementById('modelInterpretation');
    const r2 = regressionResults.rSquared;
    const dependentVar = regressionResults.model.dependentVar;
    const independentVars = regressionResults.model.independentVars;
    
    let html = `<p class="mb-3">El modelo de regresión lineal múltiple para predecir <strong>${dependentVar}</strong> utilizando ${independentVars.length} variables predictoras explica un <strong>${(r2 * 100).toFixed(2)}%</strong> de la variabilidad total.</p>`;
    
    // Interpretar R-cuadrado
    if (r2 > 0.8) {
      html += `<p class="mb-3">Con un R² de ${r2.toFixed(4)}, el modelo tiene un <span class="text-green-600 font-semibold">excelente ajuste</span> a los datos.</p>`;
    } else if (r2 > 0.6) {
      html += `<p class="mb-3">Con un R² de ${r2.toFixed(4)}, el modelo tiene un <span class="text-green-600 font-semibold">buen ajuste</span> a los datos.</p>`;
    } else if (r2 > 0.4) {
      html += `<p class="mb-3">Con un R² de ${r2.toFixed(4)}, el modelo tiene un <span class="text-yellow-600 font-semibold">ajuste moderado</span> a los datos.</p>`;
    } else {
      html += `<p class="mb-3">Con un R² de ${r2.toFixed(4)}, el modelo tiene un <span class="text-red-600 font-semibold">ajuste débil</span> a los datos. Podría ser necesario considerar variables adicionales o transformaciones.</p>`;
    }
    
    // Mostrar ecuación del modelo
    html += `<p class="mb-3">La ecuación del modelo es:</p>`;
    
    let equation = `<p class="bg-gray-100 p-3 rounded-md font-mono mb-3">${dependentVar} = ${regressionResults.model.intercept.toFixed(4)}`;
    regressionResults.model.independentVars.forEach((varName, i) => {
      const coef = regressionResults.model.coefficients[i];
      equation += coef >= 0 ? ` + ${coef.toFixed(4)} × ${varName}` : ` - ${Math.abs(coef).toFixed(4)} × ${varName}`;
    });
    equation += `</p>`;
    html += equation;
    
    // Identificar variables significativas
    const significantVars = [];
    regressionResults.model.independentVars.forEach((varName, i) => {
      const tValue = regressionResults.tValues[i+1];
      if (Math.abs(tValue) > 1.96) { // Asumiendo significancia a p < 0.05
        significantVars.push({
          name: varName,
          coefficient: regressionResults.model.coefficients[i],
          tValue: tValue
        });
      }
    });
    
    if (significantVars.length > 0) {
      html += `<p class="mb-3">Las variables con influencia estadísticamente significativa (p < 0.05) son:</p>`;
      html += `<ul class="list-disc pl-5 mb-3">`;
      significantVars.forEach(variable => {
        const impact = variable.coefficient > 0 ? 'positiva' : 'negativa';
        html += `<li><strong>${variable.name}</strong>: tiene una influencia ${impact} (coeficiente: ${variable.coefficient.toFixed(4)})</li>`;
      });
      html += `</ul>`;
    } else {
      html += `<p class="mb-3 text-yellow-600">Ninguna variable mostró una influencia estadísticamente significativa al nivel p < 0.05.</p>`;
    }
    
    modelInterpretation.innerHTML = html;
  }
  
  // Función para descargar reporte
  function downloadReport() {
    if (!regressionResults) return;
    
    let report = "INFORME DE REGRESIÓN LINEAL MÚLTIPLE\n";
    report += "===================================\n\n";
    
    report += `Fecha: ${new Date().toLocaleDateString()}\n\n`;
    
    report += "RESUMEN DEL MODELO\n";
    report += "----------------\n";
    report += `Variable dependiente: ${regressionResults.model.dependentVar}\n`;
    report += `Variables independientes: ${regressionResults.model.independentVars.join(', ')}\n`;
    report += `Número de observaciones: ${regressionResults.model.y.length}\n`;
    report += `R²: ${regressionResults.rSquared.toFixed(4)}\n`;
    report += `R² ajustado: ${regressionResults.adjustedRSquared.toFixed(4)}\n`;
    report += `Error estándar: ${regressionResults.standardError.toFixed(4)}\n\n`;
    
    report += "COEFICIENTES\n";
    report += "-----------\n";
    report += `Intercepto: ${regressionResults.model.intercept.toFixed(4)}\n`;
    
    regressionResults.model.independentVars.forEach((varName, i) => {
      report += `${varName}: ${regressionResults.model.coefficients[i].toFixed(4)}\n`;
    });
    
    report += "\nECUACIÓN DEL MODELO\n";
    report += "------------------\n";
    
    let equation = `${regressionResults.model.dependentVar} = ${regressionResults.model.intercept.toFixed(4)}`;
    regressionResults.model.independentVars.forEach((varName, i) => {
      const coef = regressionResults.model.coefficients[i];
      equation += coef >= 0 ? ` + ${coef.toFixed(4)} × ${varName}` : ` - ${Math.abs(coef).toFixed(4)} × ${varName}`;
    });
    
    report += `${equation}\n\n`;
    
    report += "VERIFICACIÓN DE SUPUESTOS\n";
    report += "------------------------\n";
    
    // Crear Blob y descargar
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte_regresion.txt';
    a.click();
    
    URL.revokeObjectURL(url);
  }
  
  // Función para mostrar análisis de supuestos
  function displayAssumptionsAnalysis() {
    if (!regressionResults) {
      document.getElementById('noAssumptionsData').classList.remove('hidden');
      document.getElementById('assumptionsContainer').classList.add('hidden');
      return;
    }
    
    document.getElementById('noAssumptionsData').classList.add('hidden');
    document.getElementById('assumptionsContainer').classList.remove('hidden');
    
    // Verificar supuestos
    checkLinearity();
    checkNormalityOfResiduals();
    checkHomoscedasticity();
    checkMulticollinearity();
    
    // Resumir supuestos
    summarizeAssumptions();
  }
  
  // Función para verificar linealidad
  function checkLinearity() {
    const ctx = document.getElementById('linearityChart').getContext('2d');
    
    // Limpiar gráfico anterior
    if (linearityChart) {
      linearityChart.destroy();
    }
    
    // Crear puntos de datos (igual que gráfico de residuos)
    const dataPoints = regressionResults.predicted.map((predicted, i) => ({
      x: predicted,
      y: regressionResults.residuals[i]
    }));
    
    // Crear gráfico
    linearityChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Residuos',
          data: dataPoints,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
          pointRadius: 5,
          pointHoverRadius: 7
        }, {
          label: 'Línea de referencia (y=0)',
          data: [
            { x: Math.min(...regressionResults.predicted), y: 0 },
            { x: Math.max(...regressionResults.predicted), y: 0 }
          ],
          type: 'line',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Valores Predichos'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Residuos'
            }
          }
        }
      }
    });
    
    // Prueba simplificada de linealidad (correlación entre predichos y residuos)
    const correlation = Math.abs(ss.sampleCorrelation(regressionResults.predicted, regressionResults.residuals));
    
    const linearityIndicator = document.getElementById('linearityIndicator');
    const linearityStatus = document.getElementById('linearityStatus');
    
    if (correlation < 0.1) {
      linearityIndicator.className = 'w-5 h-5 rounded-full bg-green-500';
      linearityStatus.textContent = 'Cumplido';
      linearityStatus.className = 'ml-2 text-sm font-medium text-green-600';
    } else if (correlation < 0.2) {
      linearityIndicator.className = 'w-5 h-5 rounded-full bg-yellow-500';
      linearityStatus.textContent = 'Parcialmente cumplido';
      linearityStatus.className = 'ml-2 text-sm font-medium text-yellow-600';
    } else {
      linearityIndicator.className = 'w-5 h-5 rounded-full bg-red-500';
      linearityStatus.textContent = 'No cumplido';
      linearityStatus.className = 'ml-2 text-sm font-medium text-red-600';
    }
  }
  
  // Función para verificar normalidad de residuos
  function checkNormalityOfResiduals() {
    const ctx = document.getElementById('normalityChart').getContext('2d');
    
    // Limpiar gráfico anterior
    if (normalityChart) {
      normalityChart.destroy();
    }
    
    // Crear histograma de residuos
    const residuals = regressionResults.residuals;
    const min = Math.min(...residuals);
    const max = Math.max(...residuals);
    
    // Crear bins para el histograma
    const binCount = 10;
    const binWidth = (max - min) / binCount;
    const bins = Array(binCount).fill(0);
    
    residuals.forEach(residual => {
      const binIndex = Math.min(Math.floor((residual - min) / binWidth), binCount - 1);
      bins[binIndex]++;
    });
    
    // Etiquetas para los bins (puntos medios)
    const labels = Array(binCount).fill(0).map((_, i) => (min + (i + 0.5) * binWidth).toFixed(2));
    
    // Crear gráfico
    normalityChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Frecuencia',
          data: bins,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Residuos'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Frecuencia'
            }
          }
        }
      }
    });
    
    // Prueba simplificada de normalidad (basada en asimetría y curtosis)
    const skewness = ss.sampleSkewness(residuals);
    const kurtosis = ss.sampleKurtosis(residuals);
    
    const normalityIndicator = document.getElementById('normalityIndicator');
    const normalityStatus = document.getElementById('normalityStatus');
    
    if (Math.abs(skewness) < 0.5 && Math.abs(kurtosis) < 1) {
      normalityIndicator.className = 'w-5 h-5 rounded-full bg-green-500';
      normalityStatus.textContent = 'Cumplido';
      normalityStatus.className = 'ml-2 text-sm font-medium text-green-600';
    } else if (Math.abs(skewness) < 1 && Math.abs(kurtosis) < 2) {
      normalityIndicator.className = 'w-5 h-5 rounded-full bg-yellow-500';
      normalityStatus.textContent = 'Parcialmente cumplido';
      normalityStatus.className = 'ml-2 text-sm font-medium text-yellow-600';
    } else {
      normalityIndicator.className = 'w-5 h-5 rounded-full bg-red-500';
      normalityStatus.textContent = 'No cumplido';
      normalityStatus.className = 'ml-2 text-sm font-medium text-red-600';
    }
  }
  
  // Función para verificar homoscedasticidad
  function checkHomoscedasticity() {
    const ctx = document.getElementById('homoscedasticityChart').getContext('2d');
    
    // Limpiar gráfico anterior
    if (homoscedasticityChart) {
      homoscedasticityChart.destroy();
    }
    
    // Crear puntos de datos (residuos absolutos vs predichos)
    const dataPoints = regressionResults.predicted.map((predicted, i) => ({
      x: predicted,
      y: Math.abs(regressionResults.residuals[i])
    }));
    
    // Crear gráfico
    homoscedasticityChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Residuos Absolutos',
          data: dataPoints,
          backgroundColor: 'rgba(153, 102, 255, 0.6)',
          borderColor: 'rgba(153, 102, 255, 1)',
          borderWidth: 1,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Valores Predichos'
            }
          },
          y: {
            title: {
              display: true,
              text: '|Residuos|'
            }
          }
        }
      }
    });
    
    // Prueba simplificada de homoscedasticidad (correlación entre predichos y residuos absolutos)
    const absResiduals = regressionResults.residuals.map(r => Math.abs(r));
    const correlation = Math.abs(ss.sampleCorrelation(regressionResults.predicted, absResiduals));
    
    const homoscedasticityIndicator = document.getElementById('homoscedasticityIndicator');
    const homoscedasticityStatus = document.getElementById('homoscedasticityStatus');
    
    if (correlation < 0.1) {
      homoscedasticityIndicator.className = 'w-5 h-5 rounded-full bg-green-500';
      homoscedasticityStatus.textContent = 'Cumplido';
      homoscedasticityStatus.className = 'ml-2 text-sm font-medium text-green-600';
    } else if (correlation < 0.3) {
      homoscedasticityIndicator.className = 'w-5 h-5 rounded-full bg-yellow-500';
      homoscedasticityStatus.textContent = 'Parcialmente cumplido';
      homoscedasticityStatus.className = 'ml-2 text-sm font-medium text-yellow-600';
    } else {
      homoscedasticityIndicator.className = 'w-5 h-5 rounded-full bg-red-500';
      homoscedasticityStatus.textContent = 'No cumplido';
      homoscedasticityStatus.className = 'ml-2 text-sm font-medium text-red-600';
    }
  }
  
  // Función para verificar multicolinealidad
  function checkMulticollinearity() {
    // Mostrar matriz de correlación
    const correlationMatrix = regressionResults.correlationMatrix;
    const independentVars = regressionResults.model.independentVars;
    
    const correlationTableHeader = document.getElementById('correlationTableHeader');
    const correlationTableBody = document.getElementById('correlationTableBody');
    
    // Limpiar contenido previo
    while (correlationTableHeader.children.length > 1) {
      correlationTableHeader.removeChild(correlationTableHeader.lastChild);
    }
    correlationTableBody.innerHTML = '';
    
    // Agregar encabezados
    independentVars.forEach(varName => {
      const th = document.createElement('th');
      th.className = 'py-2 px-3 border-b text-center';
      th.textContent = varName;
      correlationTableHeader.appendChild(th);
    });
    
    // Agregar filas
    independentVars.forEach((varName, i) => {
      const tr = document.createElement('tr');
      
      const tdVar = document.createElement('td');
      tdVar.className = 'py-2 px-3 border-b font-medium';
      tdVar.textContent = varName;
      tr.appendChild(tdVar);
      
      correlationMatrix[i].forEach((corr, j) => {
        const td = document.createElement('td');
        td.className = 'py-2 px-3 border-b text-center';
        
        // Codificación de colores para la correlación
        if (i !== j) {
          const absCorr = Math.abs(corr);
          if (absCorr > 0.7) {
            td.className += ' bg-red-100';
          } else if (absCorr > 0.5) {
            td.className += ' bg-yellow-100';
          }
        } else {
          td.className += ' bg-gray-100';
        }
        
        td.textContent = corr.toFixed(2);
        tr.appendChild(td);
      });
      
      correlationTableBody.appendChild(tr);
    });
    
    // Verificar correlaciones altas
    const highCorrelations = [];
    for (let i = 0; i < independentVars.length; i++) {
      for (let j = i + 1; j < independentVars.length; j++) {
        if (Math.abs(correlationMatrix[i][j]) > 0.7) {
          highCorrelations.push({
            var1: independentVars[i],
            var2: independentVars[j],
            corr: correlationMatrix[i][j]
          });
        }
      }
    }
    
    const multicollinearityIndicator = document.getElementById('multicollinearityIndicator');
    const multicollinearityStatus = document.getElementById('multicollinearityStatus');
    
    if (highCorrelations.length === 0) {
      multicollinearityIndicator.className = 'w-5 h-5 rounded-full bg-green-500';
      multicollinearityStatus.textContent = 'Sin multicolinealidad';
      multicollinearityStatus.className = 'ml-2 text-sm font-medium text-green-600';
    } else if (highCorrelations.length < 3) {
      multicollinearityIndicator.className = 'w-5 h-5 rounded-full bg-yellow-500';
      multicollinearityStatus.textContent = 'Posible multicolinealidad';
      multicollinearityStatus.className = 'ml-2 text-sm font-medium text-yellow-600';
    } else {
      multicollinearityIndicator.className = 'w-5 h-5 rounded-full bg-red-500';
      multicollinearityStatus.textContent = 'Multicolinealidad detectada';
      multicollinearityStatus.className = 'ml-2 text-sm font-medium text-red-600';
    }
  }
  
  // Función para resumir los supuestos
  function summarizeAssumptions() {
    const assumptionsSummaryList = document.getElementById('assumptionsSummaryList');
    const assumptionsOverallStatus = document.getElementById('assumptionsOverallStatus');
    
    assumptionsSummaryList.innerHTML = '';
    
    // Obtener estado de los indicadores
    const linearityColor = document.getElementById('linearityIndicator').className.includes('green') ? 'green' : 
                          document.getElementById('linearityIndicator').className.includes('yellow') ? 'yellow' : 'red';
                          
    const normalityColor = document.getElementById('normalityIndicator').className.includes('green') ? 'green' : 
                          document.getElementById('normalityIndicator').className.includes('yellow') ? 'yellow' : 'red';
                          
    const homoscedasticityColor = document.getElementById('homoscedasticityIndicator').className.includes('green') ? 'green' : 
                                  document.getElementById('homoscedasticityIndicator').className.includes('yellow') ? 'yellow' : 'red';
                                  
    const multicollinearityColor = document.getElementById('multicollinearityIndicator').className.includes('green') ? 'green' : 
                                  document.getElementById('multicollinearityIndicator').className.includes('yellow') ? 'yellow' : 'red';
    
    // Agregar ítems al resumen
    const items = [
      { name: 'Linealidad', status: linearityColor },
      { name: 'Normalidad de residuos', status: normalityColor },
      { name: 'Homoscedasticidad', status: homoscedasticityColor },
      { name: 'No multicolinealidad', status: multicollinearityColor }
    ];
    
    items.forEach(item => {
      const li = document.createElement('li');
      let statusText, statusClass;
      
      if (item.status === 'green') {
        statusText = 'Cumplido';
        statusClass = 'text-green-600';
      } else if (item.status === 'yellow') {
        statusText = 'Parcialmente cumplido';
        statusClass = 'text-yellow-600';
      } else {
        statusText = 'No cumplido';
        statusClass = 'text-red-600';
      }
      
      li.innerHTML = `${item.name}: <span class="${statusClass} font-medium">${statusText}</span>`;
      assumptionsSummaryList.appendChild(li);
    });
    
    // Estado general
    const statuses = items.map(item => item.status);
    
    if (statuses.every(s => s === 'green')) {
      assumptionsOverallStatus.innerHTML = '<i class="fas fa-check-circle text-green-500 mr-2"></i> Todos los supuestos se cumplen. El modelo es válido y confiable.';
      assumptionsOverallStatus.className = 'font-medium text-green-700';
    } else if (statuses.some(s => s === 'red')) {
      assumptionsOverallStatus.innerHTML = '<i class="fas fa-exclamation-circle text-red-500 mr-2"></i> Algunos supuestos no se cumplen. El modelo podría no ser confiable.';
      assumptionsOverallStatus.className = 'font-medium text-red-700';
    } else {
      assumptionsOverallStatus.innerHTML = '<i class="fas fa-exclamation-triangle text-yellow-500 mr-2"></i> Algunos supuestos se cumplen parcialmente. Interpreta el modelo con precaución.';
      assumptionsOverallStatus.className = 'font-medium text-yellow-700';
    }
  }
});
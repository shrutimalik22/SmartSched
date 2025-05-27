(function() {
    'use strict';

    // Prevent redeclaration
    if (window.ProcessSchedulerDashboard) {
        console.log('ProcessSchedulerDashboard already exists');
        return;
    }

    class ProcessSchedulerDashboard {
        constructor() {
            console.log('🚀 Initializing ProcessSchedulerDashboard...');
            
            // Initialize properties
            this.processes = [];
            this.monitoring = false;
            this.monitoringChart = null;
            this.selectedAlgorithms = new Set(['FCFS', 'SJF', 'Priority', 'Round Robin']);
            this.monitoringInterval = null;
            this.initialized = false;
            this.chartManager = new ChartManager();
            
            // Bind methods
            this.bindMethods();
            
            // Initialize when DOM is ready
            this.safeInit();
        }
        
        bindMethods() {
            const methods = [
                'addProcess', 'removeProcess', 'clearProcesses', 'analyzeProcesses',
                'generateRandomProcesses', 'loadSystemProcesses', 'startMonitoring',
                'stopMonitoring', 'saveProcessSet', 'loadProcessSet', 'init',
                'updateRealTimeStats'
            ];
            
            methods.forEach(method => {
                if (typeof this[method] === 'function') {
                    this[method] = this[method].bind(this);
                }
            });
        }
        
        safeInit() {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', this.init);
            } else {
                setTimeout(this.init, 100);
            }
        }
        
        init() {
            if (this.initialized) {
                console.log('Dashboard already initialized');
                return;
            }
            
            console.log('🔧 Starting dashboard initialization...');
            
            try {
                if (!this.checkRequiredElements()) {
                    console.warn('Required elements not found, retrying...');
                    setTimeout(this.init, 500);
                    return;
                }
                
                this.setupEventListeners();
                this.loadSystemStats();
                this.loadSavedProcessSets();
                this.setupAlgorithmSelection();
                this.updateProcessTable();
                
                this.initialized = true;
                console.log('✅ Dashboard initialized successfully');
                
                this.showAlert('Dashboard loaded successfully! 🎉', 'success');
                
            } catch (error) {
                console.error('❌ Error during dashboard initialization:', error);
                this.showAlert('Failed to initialize dashboard: ' + error.message, 'danger');
                setTimeout(this.init, 1000);
            }
        }
        
        checkRequiredElements() {
            const requiredElements = [
                'addProcess', 'clearProcesses', 'processTable', 
                'analyzeBtn', 'processCount'
            ];
            
            return requiredElements.every(id => document.getElementById(id));
        }
        
        setupEventListeners() {
            console.log('🔗 Setting up event listeners...');
            
            const eventMappings = [
                { id: 'addProcess', event: 'click', handler: this.addProcess },
                { id: 'clearProcesses', event: 'click', handler: this.clearProcesses },
                { id: 'loadSystemProcesses', event: 'click', handler: this.loadSystemProcesses },
                { id: 'generateRandom', event: 'click', handler: this.generateRandomProcesses },
                { id: 'analyzeBtn', event: 'click', handler: this.analyzeProcesses },
                { id: 'startMonitoring', event: 'click', handler: this.startMonitoring },
                { id: 'stopMonitoring', event: 'click', handler: this.stopMonitoring },
                { id: 'saveProcessSet', event: 'click', handler: this.saveProcessSet }
            ];
            
            eventMappings.forEach(({ id, event, handler }) => {
                this.attachEventListener(id, event, handler);
            });
            
            this.setupFormHandling();
            this.setupKeyboardShortcuts();
            
            console.log('✅ Event listeners setup completed');
        }
        
        attachEventListener(elementId, eventType, handler) {
            const element = document.getElementById(elementId);
            if (element) {
                element.addEventListener(eventType, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log(`🎯 ${elementId} ${eventType} triggered`);
                    
                    try {
                        handler();
                    } catch (error) {
                        console.error(`Error in ${elementId} handler:`, error);
                        this.showAlert(`Error: ${error.message}`, 'danger');
                    }
                });
                
                console.log(`✓ Event listener attached to ${elementId}`);
            } else {
                console.warn(`⚠ Element not found: ${elementId}`);
            }
        }
        
        setupFormHandling() {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                });
            });
        }
        
        setupKeyboardShortcuts() {
            const processInputs = ['processName', 'arrivalTime', 'burstTime', 'priority'];
            processInputs.forEach(inputId => {
                const input = document.getElementById(inputId);
                if (input) {
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            this.addProcess();
                        }
                    });
                }
            });
        }
        
        setupAlgorithmSelection() {
            const algorithmCards = document.querySelectorAll('.algorithm-card');
            console.log(`🎛 Found ${algorithmCards.length} algorithm cards`);
            
            algorithmCards.forEach(card => {
                const checkbox = card.querySelector('input[type="checkbox"]');
                if (!checkbox) return;
                
                const algorithmName = checkbox.value;
                
                if (this.selectedAlgorithms.has(algorithmName)) {
                    checkbox.checked = true;
                    card.classList.add('selected');
                }
                
                const handleClick = (e) => {
                    if (e.target.type !== 'checkbox') {
                        checkbox.checked = !checkbox.checked;
                    }
                    
                    if (checkbox.checked) {
                        this.selectedAlgorithms.add(algorithmName);
                        card.classList.add('selected');
                    } else {
                        this.selectedAlgorithms.delete(algorithmName);
                        card.classList.remove('selected');
                    }
                    
                    console.log('Selected algorithms:', Array.from(this.selectedAlgorithms));
                };
                
                card.addEventListener('click', handleClick);
                checkbox.addEventListener('change', handleClick);
            });
        }
        
        addProcess() {
            console.log('➕ Adding process...');
            
            try {
                const name = this.getInputValue('processName', '').trim();
                const arrivalTime = this.getInputValue('arrivalTime', 0, parseInt);
                const burstTime = this.getInputValue('burstTime', 1, parseInt);
                const priority = this.getInputValue('priority', 1, parseInt);
                
                const validation = this.validateProcessInput(name, arrivalTime, burstTime, priority);
                if (!validation.isValid) {
                    this.showAlert(validation.error, 'warning');
                    return;
                }
                
                const process = { 
                    name, 
                    arrival_time: arrivalTime, 
                    burst_time: burstTime, 
                    priority 
                };
                
                this.processes.push(process);
                this.updateProcessTable();
                this.clearProcessForm();
                this.showAlert(`Process "${name}" added successfully ✅`, 'success');
                
                console.log('✅ Process added:', process);
                
            } catch (error) {
                console.error('Error adding process:', error);
                this.showAlert('Failed to add process: ' + error.message, 'danger');
            }
        }
        
        validateProcessInput(name, arrivalTime, burstTime, priority) {
            if (!name) {
                return { isValid: false, error: 'Please enter a process name' };
            }
            
            if (name.length > 50) {
                return { isValid: false, error: 'Process name too long (max 50 characters)' };
            }
            
            if (this.processes.some(p => p.name === name)) {
                return { isValid: false, error: 'Process name already exists' };
            }
            
            if (isNaN(arrivalTime) || arrivalTime < 0) {
                return { isValid: false, error: 'Arrival time must be a non-negative number' };
            }
            
            if (isNaN(burstTime) || burstTime <= 0) {
                return { isValid: false, error: 'Burst time must be greater than 0' };
            }
            
            if (isNaN(priority) || priority < 1 || priority > 5) {
                return { isValid: false, error: 'Priority must be between 1 and 5' };
            }
            
            return { isValid: true };
        }
        
        removeProcess(index) {
            console.log('🗑 Removing process at index:', index);
            
            try {
                if (index >= 0 && index < this.processes.length) {
                    const removedProcess = this.processes.splice(index, 1)[0];
                    this.updateProcessTable();
                    this.showAlert(`Process "${removedProcess.name}" removed`, 'info');
                    console.log('✅ Process removed:', removedProcess);
                } else {
                    this.showAlert('Invalid process index', 'warning');
                }
            } catch (error) {
                console.error('Error removing process:', error);
                this.showAlert('Failed to remove process', 'danger');
            }
        }
        
        clearProcesses() {
            console.log('🧹 Clearing all processes...');
            
            try {
                if (this.processes.length === 0) {
                    this.showAlert('No processes to clear', 'info');
                    return;
                }
                
                const count = this.processes.length;
                this.processes = [];
                this.updateProcessTable();
                this.showAlert(`Cleared ${count} processes`, 'info');
                
            } catch (error) {
                console.error('Error clearing processes:', error);
                this.showAlert('Failed to clear processes', 'danger');
            }
        }
        
        clearProcessForm() {
            const inputs = [
                { id: 'processName', value: '' },
                { id: 'arrivalTime', value: '0' },
                { id: 'burstTime', value: '1' },
                { id: 'priority', value: '3' }
            ];
            
            inputs.forEach(({ id, value }) => {
                this.setInputValue(id, value);
            });
            
            const nameInput = document.getElementById('processName');
            if (nameInput) {
                setTimeout(() => nameInput.focus(), 100);
            }
        }
        
        updateProcessTable() {
            const tbody = document.querySelector('#processTable tbody');
            if (!tbody) {
                console.warn('Process table tbody not found');
                return;
            }
            
            tbody.innerHTML = '';
            
            this.processes.forEach((process, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${this.escapeHtml(process.name)}</td>
                    <td>${process.arrival_time}</td>
                    <td>${process.burst_time}</td>
                    <td>${process.priority}</td>
                    <td>
                        <button class="btn btn-danger btn-sm" 
                                onclick="window.dashboard.removeProcess(${index})" 
                                title="Remove process">
                            🗑 Remove
                        </button>
                    </td>
                `;
                tbody.appendChild(row);
            });
            
            this.setElementText('processCount', this.processes.length);
            console.log(`📊 Process table updated with ${this.processes.length} processes`);
        }
        
        async loadSystemProcesses() {
            console.log('💻 Loading system processes...');
            
            try {
                this.showLoading('loadSystemProcesses');
                
                const limit = Math.max(1, Math.min(50, this.getInputValue('processLimit', 10, parseInt)));
                const response = await this.fetchWithTimeout(`/load-system-processes?limit=${limit}`, 10000);
                
                const data = await response.json();
                
                if (data.success) {
                    this.processes = data.processes || [];
                    this.updateProcessTable();
                    this.showAlert(`Loaded ${this.processes.length} system processes 💻`, 'success');
                } else {
                    this.showAlert(data.error || 'Failed to load system processes', 'danger');
                }
                
            } catch (error) {
                console.error('Error loading system processes:', error);
                this.showAlert('Error loading system processes: ' + error.message, 'danger');
            } finally {
                this.hideLoading('loadSystemProcesses');
            }
        }
        
        generateRandomProcesses() {
            console.log('🎲 Generating random processes...');
            
            try {
                const count = Math.max(1, Math.min(50, this.getInputValue('randomCount', 5, parseInt)));
                
                this.processes = Utils.generateRandomProcesses(count);
                this.updateProcessTable();
                this.showAlert(`Generated ${count} random processes 🎲`, 'success');
                
            } catch (error) {
                console.error('Error generating random processes:', error);
                this.showAlert('Failed to generate random processes', 'danger');
            }
        }
        
        async analyzeProcesses() {
            console.log('🔍 Starting process analysis...');
            
            try {
                if (this.processes.length === 0) {
                    this.showAlert('Please add some processes first', 'warning');
                    return;
                }
                
                if (this.selectedAlgorithms.size === 0) {
                    this.showAlert('Please select at least one algorithm', 'warning');
                    return;
                }
                
                this.showLoading('analyzeBtn');
                
                const quantum = Math.max(1, this.getInputValue('quantum', 2, parseInt));
                const requestData = {
                    processes: this.processes,
                    quantum: quantum,
                    algorithms: Array.from(this.selectedAlgorithms)
                };
                
                console.log('📤 Analysis request data:', requestData);
                
                const response = await this.fetchWithTimeout('/analyze', 15000, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestData)
                });
                
                const data = await response.json();
                
                if (data.success) {
                    this.displayResults(data.analysis);
                    this.showAlert('Analysis completed successfully! 🎉', 'success');
                } else {
                    this.showAlert(data.error || 'Analysis failed', 'danger');
                }
                
            } catch (error) {
                console.error('Error during analysis:', error);
                this.showAlert('Error during analysis: ' + error.message, 'danger');
            } finally {
                this.hideLoading('analyzeBtn');
            }
        }
        
        displayResults(analysis) {
            console.log('📊 Displaying analysis results:', analysis);
            
            const resultsSection = document.getElementById('resultsSection');
            const resultsContainer = document.getElementById('resultsContainer');
            
            if (!resultsSection || !resultsContainer) {
                console.error('Results containers not found');
                this.showAlert('Results display error: containers not found', 'danger');
                return;
            }
            
            resultsSection.classList.remove('hidden');
            resultsContainer.innerHTML = '';
            
            try {
                // Display summary
                if (analysis.summary && analysis.best_algorithms) {
                    resultsContainer.appendChild(this.createSummaryCard(analysis.summary, analysis.best_algorithms));
                }
                
                // Display individual algorithm results
                if (analysis.all_results) {
                    Object.entries(analysis.all_results).forEach(([algorithmName, data]) => {
                        const card = data.error 
                            ? this.createErrorCard(algorithmName, data.error)
                            : this.createResultCard(algorithmName, data);
                        resultsContainer.appendChild(card);
                    });
                }
                
                // Display recommendations
                if (analysis.recommendations?.length > 0) {
                    resultsContainer.appendChild(this.createRecommendationsCard(analysis.recommendations));
                }
                
                // Create comparison chart
                if (analysis.all_results && Object.keys(analysis.all_results).length > 1) {
                    this.createComparisonChart(analysis, resultsContainer);
                }
                
                setTimeout(() => {
                    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
                
            } catch (error) {
                console.error('Error displaying results:', error);
                this.showAlert('Error displaying results: ' + error.message, 'danger');
            }
        }
        
        createSummaryCard(summary, bestAlgorithms) {
            const card = document.createElement('div');
            card.className = 'card mb-4 animate-fadeInUp';
            
            let bestMetricsHtml = '';
            Object.entries(bestAlgorithms).forEach(([metric, data]) => {
                const metricName = metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const icon = this.getMetricIcon(metric);
                bestMetricsHtml += `
                    <div class="metric-item">
                        <div class="metric-label">${icon} ${metricName}</div>
                        <div class="metric-value">${this.escapeHtml(data.algorithm)}</div>
                        <div class="text-sm text-gray-600">${data.value.toFixed(2)}</div>
                    </div>
                `;
            });
            
            card.innerHTML = `
                <div class="card-header">
                    <h3 class="card-title">🏆 Analysis Summary</h3>
                </div>
                <div class="card-body">
                    <div class="alert alert-info mb-4">
                        <strong>🥇 Best Overall Algorithm:</strong> ${this.escapeHtml(summary.best_overall || 'N/A')}
                        <br>
                        <strong>💡 Recommendation:</strong> ${this.escapeHtml(summary.recommendation || 'N/A')}
                    </div>
                    <h4 class="font-semibold mb-2">📈 Best Algorithms by Metric:</h4>
                    <div class="metrics-grid">
                        ${bestMetricsHtml}
                    </div>
                </div>
            `;
            
            return card;
        }
        
        createResultCard(algorithmName, data) {
            const card = document.createElement('div');
            card.className = 'algorithm-result mb-4 animate-fadeInUp';
            
            const ganttId = `gantt-${algorithmName.replace(/\s+/g, '-').toLowerCase()}`;
            
            let metricsHtml = '';
            Object.entries(data.metrics).forEach(([key, value]) => {
                const metricName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const icon = this.getMetricIcon(key);
                metricsHtml += `
                    <div class="metric-item">
                        <div class="metric-value">${typeof value === 'number' ? value.toFixed(2) : value}</div>
                        <div class="metric-label">${icon} ${metricName}</div>
                    </div>
                `;
            });
            
            let processResultsHtml = '';
            data.results.forEach(result => {
                processResultsHtml += `
                    <tr>
                        <td>${this.escapeHtml(result.name)}</td>
                        <td>${result.start_time}</td>
                        <td>${result.completion_time}</td>
                        <td>${result.turnaround_time}</td>
                        <td>${result.waiting_time}</td>
                        <td>${result.response_time}</td>
                    </tr>
                `;
            });
            
            card.innerHTML = `
                <div class="algorithm-header">
                    <h3>🔧 ${this.escapeHtml(algorithmName)}</h3>
                    <span class="badge badge-primary">✅ Completed</span>
                </div>
                <div class="card-body">
                    <div class="metrics-grid mb-4">
                        ${metricsHtml}
                    </div>
                    
                    <h4 class="font-semibold mb-2">📈 Gantt Chart</h4>
                    <div id="${ganttId}" class="gantt-container mb-4"></div>
                    
                    <h4 class="font-semibold mb-2">📋 Process Results</h4>
                    <div class="table-responsive">
                        <table class="process-table">
                            <thead>
                                <tr>
                                    <th>Process</th>
                                    <th>Start Time</th>
                                    <th>Completion Time</th>
                                    <th>Turnaround Time</th>
                                    <th>Waiting Time</th>
                                    <th>Response Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${processResultsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            
            setTimeout(() => {
                this.chartManager.createGanttChart(ganttId, data.results, algorithmName);
            }, 200);
            
            return card;
        }
        
        createErrorCard(algorithmName, error) {
            const card = document.createElement('div');
            card.className = 'algorithm-result mb-4';
            card.innerHTML = `
                <div class="algorithm-header">
                    <h3>❌ ${this.escapeHtml(algorithmName)}</h3>
                    <span class="badge badge-danger">Error</span>
                </div>
                <div class="card-body">
                    <div class="alert alert-danger">
                        <strong>Error:</strong> ${this.escapeHtml(error)}
                    </div>
                </div>
            `;
            return card;
        }
        
        createRecommendationsCard(recommendations) {
            const card = document.createElement('div');
            card.className = 'card mt-4 animate-fadeInUp';
            
            let recommendationsHtml = '';
            recommendations.forEach((rec, index) => {
                recommendationsHtml += `<li class="mb-2">💡 ${this.escapeHtml(rec)}</li>`;
            });
            
            card.innerHTML = `
                <div class="card-header">
                    <h3 class="card-title">🎯 Recommendations</h3>
                </div>
                <div class="card-body">
                    <ul class="list-disc pl-6 space-y-2">
                        ${recommendationsHtml}
                    </ul>
                </div>
            `;
            
            return card;
        }
        
        // createComparisonChart(analysis, container) {
        //     const chartContainer = document.createElement('div');
        //     chartContainer.className = 'card mt-4 animate-fadeInUp';
        //     chartContainer.innerHTML = `
        //         <div class="card-header">
        //             <h3 class="card-title">📊 Performance Comparison</h3>
        //         </div>
        //         <div class="card-body">
        //             <canvas id="comparisonChart" width="400" height="200"></canvas>
        //         </div>
        //     `;
        //     container.appendChild(chartContainer);
            
        //     setTimeout(() => {
        //         this.chartManager.createMetricsChart('comparisonChart', analysis);
        //     }, 300);
        // }
        
        async startMonitoring() {
            console.log('📊 Starting system monitoring...');
            
            try {
                const response = await this.fetchWithTimeout('/start-monitoring', 5000, { method: 'POST' });
                const data = await response.json();
                
                if (data.success) {
                    this.monitoring = true;
                    this.monitoringChart = this.chartManager.createMonitoringChart('monitoringChart');
                    this.startMonitoringUpdates();
                    this.showAlert('System monitoring started 📈', 'success');
                } else {
                    this.showAlert(data.error || 'Failed to start monitoring', 'danger');
                }
            } catch (error) {
                console.error('Error starting monitoring:', error);
                this.showAlert('Error starting monitoring: ' + error.message, 'danger');
            }
        }
        
        async stopMonitoring() {
            console.log('⏹ Stopping system monitoring...');
            
            try {
                const response = await this.fetchWithTimeout('/stop-monitoring', 5000, { method: 'POST' });
                const data = await response.json();
                
                if (data.success) {
                    this.monitoring = false;
                    if (this.monitoringInterval) {
                        clearInterval(this.monitoringInterval);
                        this.monitoringInterval = null;
                    }
                    this.showAlert('System monitoring stopped ⏹', 'info');
                } else {
                    this.showAlert(data.error || 'Failed to stop monitoring', 'danger');
                }
            } catch (error) {
                console.error('Error stopping monitoring:', error);
                this.showAlert('Error stopping monitoring: ' + error.message, 'danger');
            }
        }
        
        startMonitoringUpdates() {
            if (!this.monitoring || this.monitoringInterval) return;
            
            this.monitoringInterval = setInterval(async () => {
                if (!this.monitoring) {
                    clearInterval(this.monitoringInterval);
                    this.monitoringInterval = null;
                    return;
                }
                
                try {
                    const response = await fetch('/monitoring-data');
                    const data = await response.json();
                    
                    if (data.success && data.data) {
                        this.chartManager.updateMonitoringChart('monitoringChart', data.data);
                    }
                } catch (error) {
                    console.error('Error updating monitoring data:', error);
                }
            }, 2000);
        }
        
        updateRealTimeStats(data) {
            if (data.cpu !== undefined) {
                this.setElementText('cpuUsage', data.cpu.toFixed(1));
            }
            if (data.memory !== undefined) {
                this.setElementText('memoryUsage', data.memory.toFixed(1));
            }
            if (data.processes !== undefined) {
                this.setElementText('processCount', data.processes);
            }
        }
        
        async loadSystemStats() {
            try {
                const response = await fetch('/system-stats');
                if (!response.ok) return;
                
                const data = await response.json();
                if (data.success && data.stats) {
                    this.updateSystemStats(data.stats);
                }
            } catch (error) {
                console.error('Error loading system stats:', error);
            }
        }
        
        updateSystemStats(stats) {
            if (stats.cpu) {
                this.setElementText('cpuUsage', stats.cpu.usage_percent.toFixed(1));
            }
            if (stats.memory) {
                this.setElementText('memoryUsage', stats.memory.percent.toFixed(1));
            }
            if (stats.system) {
                this.setElementText('processCount', stats.system.process_count);
            }
        }
        
        async saveProcessSet() {
            const name = this.getInputValue('setName', '').trim();
            if (!name) {
                this.showAlert('Please enter a name for the process set', 'warning');
                return;
            }
            
            if (this.processes.length === 0) {
                this.showAlert('No processes to save', 'warning');
                return;
            }
            
            try {
                const response = await this.fetchWithTimeout('/save-process-set', 10000, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        processes: this.processes
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    this.showAlert(data.message, 'success');
                    this.setInputValue('setName', '');
                    this.loadSavedProcessSets();
                } else {
                    this.showAlert(data.error || 'Failed to save process set', 'danger');
                }
            } catch (error) {
                console.error('Error saving process set:', error);
                this.showAlert('Error saving process set: ' + error.message, 'danger');
            }
        }
        
        async loadSavedProcessSets() {
            try {
                const response = await fetch('/saved-process-sets');
                const data = await response.json();
                
                if (data.success) {
                    const container = document.getElementById('savedSets');
                    if (container) {
                        container.innerHTML = '';
                        
                        data.sets.forEach(setName => {
                            const button = document.createElement('button');
                            button.className = 'btn btn-secondary btn-sm';
                            button.textContent = setName;
                            button.onclick = () => this.loadProcessSet(setName);
                            container.appendChild(button);
                        });
                    }
                }
            } catch (error) {
                console.error('Error loading saved process sets:', error);
            }
        }
        
        async loadProcessSet(name) {
            try {
                const response = await fetch(`/load-process-set/${encodeURIComponent(name)}`);
                const data = await response.json();
                
                if (data.success) {
                    this.processes = data.processes || [];
                    this.updateProcessTable();
                    this.showAlert(`Loaded process set "${name}" 📁`, 'success');
                } else {
                    this.showAlert(data.error || 'Failed to load process set', 'danger');
                }
            } catch (error) {
                console.error('Error loading process set:', error);
                this.showAlert('Error loading process set: ' + error.message, 'danger');
            }
        }
        
        // Utility methods
        async fetchWithTimeout(url, timeout = 10000, options = {}) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);
            
            try {
                const response = await fetch(url, {
                    ...options,
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                return response;
            } catch (error) {
                clearTimeout(timeoutId);
                if (error.name === 'AbortError') {
                    throw new Error('Request timeout');
                }
                throw error;
            }
        }
        
        getInputValue(elementId, defaultValue, converter = null) {
            const element = document.getElementById(elementId);
            if (!element) return defaultValue;
            
            const value = element.value.trim();
            if (!value) return defaultValue;
            
            if (converter) {
                const converted = converter(value);
                return isNaN(converted) ? defaultValue : converted;
            }
            return value;
        }
        
        setInputValue(elementId, value) {
            const element = document.getElementById(elementId);
            if (element) element.value = value;
        }
        
        setElementText(elementId, text) {
            const element = document.getElementById(elementId);
            if (element) element.textContent = text;
        }
        
        escapeHtml(text) {
            if (typeof text !== 'string') return text;
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        getMetricIcon(metric) {
            const icons = {
                'avg_waiting_time': '⏱',
                'avg_turnaround_time': '🔄',
                'avg_response_time': '⚡',
                'throughput': '📈',
                'cpu_utilization': '💻',
                'total_time': '⏰'
            };
            return icons[metric] || '📊';
        }
        
        showAlert(message, type = 'info') {
            console.log(`Alert (${type}):`, message);
            
            let alertContainer = document.getElementById('alertContainer');
            if (!alertContainer) {
                alertContainer = document.createElement('div');
                alertContainer.id = 'alertContainer';
                alertContainer.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 9999;
                    max-width: 400px;
                    pointer-events: none;
                `;
                document.body.appendChild(alertContainer);
            }
            
            const alert = document.createElement('div');
            alert.className = `alert alert-${type} mb-2 animate-slideInRight`;
            alert.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                pointer-events: auto;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            `;
            
            alert.innerHTML = `
                <span>${this.escapeHtml(message)}</span>
                <button type="button" class="btn-close" onclick="this.parentElement.remove()">×</button>
            `;
            
            alertContainer.appendChild(alert);
            
            setTimeout(() => {
                if (alert.parentElement) {
                    alert.style.opacity = '0';
                    alert.style.transform = 'translateX(100%)';
                    setTimeout(() => alert.remove(), 300);
                }
            }, 5000);
        }
        
        showLoading(elementId) {
            const element = document.getElementById(elementId);
            if (element) {
                element.disabled = true;
                element.dataset.originalText = element.innerHTML;
                element.innerHTML = '<span class="loading"></span> Processing...';
            }
        }
        
        hideLoading(elementId) {
            const element = document.getElementById(elementId);
            if (element) {
                element.disabled = false;
                element.innerHTML = element.dataset.originalText || 'Submit';
                delete element.dataset.originalText;
            }
        }
    }
    
    // Export to global scope
    window.ProcessSchedulerDashboard = ProcessSchedulerDashboard;
    
    // Initialize dashboard
    console.log('🚀 ProcessSchedulerDashboard class defined, creating instance...');
    window.dashboard = new ProcessSchedulerDashboard();
    console.log('✅ Dashboard instance created and assigned to window.dashboard');

})();

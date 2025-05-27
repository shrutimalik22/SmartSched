// Chart management for the application
class ChartManager {
    constructor() {
        this.charts = {};
        this.colors = [
            '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
            '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
        ];
    }
    
    createGanttChart(containerId, results, algorithm) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.warn(`Gantt chart container ${containerId} not found`);
            return;
        }
        
        container.innerHTML = '';
        
        if (!results || results.length === 0) {
            container.innerHTML = '<p class="text-center text-gray-600">No data to display</p>';
            return;
        }
        
        const maxTime = Math.max(...results.map(r => r.completion_time));
        const chartHeight = 60;
        
        const chart = document.createElement('div');
        chart.className = 'gantt-chart';
        chart.style.height = `${chartHeight}px`;
        
        results.forEach((result, index) => {
            const bar = document.createElement('div');
            bar.className = 'gantt-bar';
            bar.style.left = `${(result.start_time / maxTime) * 100}%`;
            bar.style.width = `${((result.completion_time - result.start_time) / maxTime) * 100}%`;
            bar.style.backgroundColor = this.colors[index % this.colors.length];
            bar.textContent = result.name;
            bar.title = `${result.name}: ${result.start_time}-${result.completion_time} (Duration: ${result.completion_time - result.start_time})`;
            
            chart.appendChild(bar);
        });
        
        // Add time scale
        const timeScale = document.createElement('div');
        timeScale.className = 'time-scale';
        timeScale.style.cssText = `
            display: flex;
            justify-content: space-between;
            margin-top: 0.5rem;
            font-size: 0.75rem;
            color: #6b7280;
        `;
        
        const timePoints = Math.min(10, maxTime + 1);
        for (let i = 0; i <= timePoints; i++) {
            const tick = document.createElement('span');
            tick.textContent = Math.round((i / timePoints) * maxTime);
            timeScale.appendChild(tick);
        }
        
        container.appendChild(chart);
        container.appendChild(timeScale);
        
        console.log(`✅ Gantt chart created for ${algorithm}`);
    }
    
    createMetricsChart(containerId, analysis) {
        const ctx = document.getElementById(containerId);
        if (!ctx) {
            console.warn(`Metrics chart canvas ${containerId} not found`);
            return;
        }
        
        const algorithms = Object.keys(analysis.all_results).filter(
            algo => !analysis.all_results[algo].error
        );
        
        if (algorithms.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-center text-gray-600">No valid data for comparison</p>';
            return;
        }
        
        const metrics = ['avg_waiting_time', 'avg_turnaround_time', 'avg_response_time'];
        
        const datasets = metrics.map((metric, index) => ({
            label: metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            data: algorithms.map(algo => {
                const result = analysis.all_results[algo];
                return result.metrics[metric] || 0;
            }),
            backgroundColor: this.colors[index],
            borderColor: this.colors[index],
            borderWidth: 1
        }));
        
        if (this.charts[containerId]) {
            this.charts[containerId].destroy();
        }
        
        this.charts[containerId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: algorithms,
                datasets: datasets
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Algorithm Performance Comparison'
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Time Units'
                        }
                    }
                }
            }
        });
        
        console.log(`✅ Metrics chart created with ${algorithms.length} algorithms`);
    }
    
    createMonitoringChart(containerId) {
        const ctx = document.getElementById(containerId);
        if (!ctx) {
            console.warn(`Monitoring chart canvas ${containerId} not found`);
            return null;
        }
        
        if (this.charts[containerId]) {
            this.charts[containerId].destroy();
        }
        
        this.charts[containerId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'CPU Usage (%)',
                        data: [],
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Memory Usage (%)',
                        data: [],
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Real-time System Performance'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Usage (%)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                },
                animation: {
                    duration: 0
                }
            }
        });
        
        console.log(`✅ Monitoring chart created`);
        return this.charts[containerId];
    }
    
    updateMonitoringChart(containerId, data) {
        const chart = this.charts[containerId];
        if (!chart || !data) return;
        
        const maxPoints = 20;
        const timestamps = data.timestamps.slice(-maxPoints).map(t => 
            new Date(t * 1000).toLocaleTimeString()
        );
        
        chart.data.labels = timestamps;
        chart.data.datasets[0].data = data.cpu_usage.slice(-maxPoints);
        chart.data.datasets[1].data = data.memory_usage.slice(-maxPoints);
        
        chart.update('none');
    }
    
    destroyChart(containerId) {
        if (this.charts[containerId]) {
            this.charts[containerId].destroy();
            delete this.charts[containerId];
        }
    }
    
    destroyAllCharts() {
        Object.keys(this.charts).forEach(id => {
            this.destroyChart(id);
        });
    }
}

// Export chart manager
window.ChartManager = ChartManager;
console.log('✅ ChartManager loaded');

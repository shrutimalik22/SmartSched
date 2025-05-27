// Utility functions for the application
class Utils {
    static formatTime(seconds) {
        if (seconds < 60) {
            return `${seconds}s`;
        } else if (seconds < 3600) {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            return `${minutes}m ${remainingSeconds}s`;
        } else {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            return `${hours}h ${minutes}m`;
        }
    }
    
    static formatBytes(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }
    
    static generateColors(count) {
        const colors = [
            '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
            '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1',
            '#14b8a6', '#f43f5e', '#a855f7', '#3b82f6', '#22c55e'
        ];
        
        if (count <= colors.length) {
            return colors.slice(0, count);
        }
        
        // Generate additional colors if needed
        const additionalColors = [];
        for (let i = colors.length; i < count; i++) {
            const hue = (i * 137.508) % 360; // Golden angle approximation
            additionalColors.push(`hsl(${hue}, 70%, 50%)`);
        }
        
        return [...colors, ...additionalColors];
    }
    
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    static escapeHtml(text) {
        if (typeof text !== 'string') return text;
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    static validateProcess(process) {
        const errors = [];
        
        if (!process.name || process.name.trim() === '') {
            errors.push('Process name is required');
        }
        
        if (process.burst_time <= 0) {
            errors.push('Burst time must be greater than 0');
        }
        
        if (process.arrival_time < 0) {
            errors.push('Arrival time cannot be negative');
        }
        
        if (process.priority < 1 || process.priority > 5) {
            errors.push('Priority must be between 1 and 5');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
    
    static generateRandomProcesses(count = 5) {
        const processes = [];
        const processNames = [
            'Chrome', 'Firefox', 'VSCode', 'Spotify', 'Discord', 
            'Slack', 'Photoshop', 'Word', 'Excel', 'Calculator',
            'Notepad', 'Paint', 'Zoom', 'Teams', 'Outlook'
        ];
        
        for (let i = 0; i < count; i++) {
            const name = processNames[i % processNames.length] + 
                        (i >= processNames.length ? ` ${Math.floor(i / processNames.length) + 1}` : '');
            
            processes.push({
                name: name,
                arrival_time: Math.floor(Math.random() * 10),
                burst_time: Math.floor(Math.random() * 15) + 1,
                priority: Math.floor(Math.random() * 5) + 1
            });
        }
        
        return processes;
    }
}

// Export for use in other modules
window.Utils = Utils;

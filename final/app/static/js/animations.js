// Animation utilities and effects

class AnimationManager {
    constructor() {
        this.animationQueue = [];
        this.isAnimating = false;
    }
    
    // Animate process execution in Gantt chart
    animateGanttChart(containerId, results, duration = 2000) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const ganttChart = container.querySelector('.gantt-chart');
        if (!ganttChart) return;
        
        const bars = ganttChart.querySelectorAll('.gantt-bar');
        const maxTime = Math.max(...results.map(r => r.completion_time));
        
        // Reset all bars
        bars.forEach(bar => {
            bar.style.width = '0%';
            bar.style.opacity = '0';
        });
        
        // Animate bars sequentially
        let delay = 0;
        results.forEach((result, index) => {
            setTimeout(() => {
                const bar = bars[index];
                if (bar) {
                    bar.style.transition = 'width 0.5s ease, opacity 0.3s ease';
                    bar.style.opacity = '1';
                    bar.style.width = `${((result.completion_time - result.start_time) / maxTime) * 100}%`;
                }
            }, delay);
            delay += 200;
        });
    }
    
    // Animate metrics cards
    animateMetrics(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const metricCards = container.querySelectorAll('.metric-card');
        
        metricCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    // Animate table rows
    animateTableRows(tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;
        
        const rows = table.querySelectorAll('tbody tr');
        
        rows.forEach((row, index) => {
            row.style.opacity = '0';
            row.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                row.style.opacity = '1';
                row.style.transform = 'translateX(0)';
            }, index * 50);
        });
    }
    
    // Pulse animation for important elements
    pulse(elementId, duration = 1000) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.animation = `pulse ${duration}ms ease-in-out`;
        
        setTimeout(() => {
            element.style.animation = '';
        }, duration);
    }
    
    // Shake animation for errors
    shake(elementId, duration = 500) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.animation = `shake ${duration}ms ease-in-out`;
        
        setTimeout(() => {
            element.style.animation = '';
        }, duration);
    }
    
    // Fade in animation
    fadeIn(elementId, duration = 500) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.opacity = '0';
        element.style.display = 'block';
        
        setTimeout(() => {
            element.style.transition = `opacity ${duration}ms ease`;
            element.style.opacity = '1';
        }, 10);
    }
    
    // Fade out animation
    fadeOut(elementId, duration = 500) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.transition = `opacity ${duration}ms ease`;
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.display = 'none';
        }, duration);
    }
    
    // Slide down animation
    slideDown(elementId, duration = 300) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.maxHeight = '0';
        element.style.overflow = 'hidden';
        element.style.transition = `max-height ${duration}ms ease`;
        
        setTimeout(() => {
            element.style.maxHeight = element.scrollHeight + 'px';
        }, 10);
        
        setTimeout(() => {
            element.style.maxHeight = '';
            element.style.overflow = '';
        }, duration);
    }
    
    // Slide up animation
    slideUp(elementId, duration = 300) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.style.maxHeight = element.scrollHeight + 'px';
        element.style.overflow = 'hidden';
        element.style.transition = `max-height ${duration}ms ease`;
        
        setTimeout(() => {
            element.style.maxHeight = '0';
        }, 10);
        
        setTimeout(() => {
            element.style.display = 'none';
        }, duration);
    }
}

// CSS animations
const animationCSS = `
@keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
}

@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes bounce {
    0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
    40%, 43% { transform: translate3d(0,-15px,0); }
    70% { transform: translate3d(0,-7px,0); }
    90% { transform: translate3d(0,-2px,0); }
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translate3d(0, 40px, 0);
    }
    to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
    }
}

@keyframes slideInRight {
    from {
        transform: translate3d(100%, 0, 0);
        visibility: visible;
    }
    to {
        transform: translate3d(0, 0, 0);
    }
}

.animate-pulse { animation: pulse 2s infinite; }
.animate-bounce { animation: bounce 1s infinite; }
.animate-fadeInUp { animation: fadeInUp 0.5s ease-out; }
.animate-slideInRight { animation: slideInRight 0.5s ease-out; }
`;

// Inject animation CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = animationCSS;
document.head.appendChild(styleSheet);

// Export animation manager
window.AnimationManager = AnimationManager;

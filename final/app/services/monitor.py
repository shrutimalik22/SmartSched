import psutil
import threading
import time
from typing import List, Dict, Any
from app.models.process import Process
import logging

logger = logging.getLogger(__name__)

class SystemMonitor:
    def __init__(self):
        self.monitoring = False
        self.monitor_thread = None
        self.system_data = {
            'cpu_usage': [],
            'memory_usage': [],
            'process_count': [],
            'timestamps': []
        }
        self.max_data_points = 50
        self._lock = threading.Lock()
    
    def start_monitoring(self) -> bool:
        """Start real-time system monitoring"""
        try:
            if self.monitoring:
                logger.warning("Monitoring already started")
                return True
                
            self.monitoring = True
            self.monitor_thread = threading.Thread(target=self._monitor_loop, daemon=True)
            self.monitor_thread.start()
            logger.info("✅ System monitoring started")
            return True
        except Exception as e:
            logger.error(f"❌ Failed to start monitoring: {e}")
            self.monitoring = False
            return False
    
    def stop_monitoring(self) -> bool:
        """Stop system monitoring"""
        try:
            self.monitoring = False
            if self.monitor_thread and self.monitor_thread.is_alive():
                self.monitor_thread.join(timeout=5)
            logger.info("⏹ System monitoring stopped")
            return True
        except Exception as e:
            logger.error(f"❌ Failed to stop monitoring: {e}")
            return False
    
    def _monitor_loop(self):
        """Main monitoring loop"""
        logger.info("📊 Monitoring loop started")
        
        while self.monitoring:
            try:
                # Collect system metrics
                cpu_percent = psutil.cpu_percent(interval=0.1)
                memory = psutil.virtual_memory()
                process_count = len(psutil.pids())
                timestamp = time.time()
                
                # Store data with thread safety
                with self._lock:
                    self.system_data['cpu_usage'].append(cpu_percent)
                    self.system_data['memory_usage'].append(memory.percent)
                    self.system_data['process_count'].append(process_count)
                    self.system_data['timestamps'].append(timestamp)
                    
                    # Limit data points
                    if len(self.system_data['cpu_usage']) > self.max_data_points:
                        for key in self.system_data:
                            self.system_data[key].pop(0)
                
                # Emit real-time data via SocketIO
                from app import socketio
                socketio.emit('monitoring_update', {
                    'cpu': cpu_percent,
                    'memory': memory.percent,
                    'processes': process_count,
                    'timestamp': timestamp
                })
                
                time.sleep(2)  # Update every 2 seconds
                
            except Exception as e:
                logger.error(f"Monitoring error: {e}")
                time.sleep(5)
    
    def get_system_processes(self, limit: int = 10, filter_user: bool = True) -> List[Process]:
        """Get current system processes"""
        processes = []
        seen_names = set()
        
        try:
            current_user = None
            if filter_user:
                try:
                    current_user = psutil.Process().username()
                except:
                    filter_user = False
            
            for proc in psutil.process_iter(['pid', 'name', 'username', 'cpu_times', 'memory_info', 'nice']):
                try:
                    info = proc.info
                    name = info.get('name', 'Unknown')
                    username = info.get('username', '')
                    
                    # Filter by user if requested
                    if filter_user and current_user and current_user.lower() not in username.lower():
                        continue
                    
                    # Skip duplicates
                    if name in seen_names:
                        continue
                    
                    # Calculate burst time (use CPU time or default)
                    cpu_times = info.get('cpu_times')
                    burst_time = 1
                    if cpu_times:
                        burst_time = max(1, int(cpu_times.user + cpu_times.system))
                    
                    # Calculate priority (use nice value or default)
                    nice_value = info.get('nice', 0)
                    priority = max(1, min(5, 3 + (nice_value // 5)))  # Convert to 1-5 scale
                    
                    process = Process(
                        name=f"{name}_{info['pid']}",  # Make unique
                        arrival_time=0,  # Assume all arrive at time 0
                        burst_time=burst_time,
                        priority=priority,
                        pid=info['pid']
                    )
                    
                    processes.append(process)
                    seen_names.add(name)
                    
                    if len(processes) >= limit:
                        break
                        
                except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                    continue
                    
        except Exception as e:
            logger.error(f"Error getting system processes: {e}")
        
        return processes
    
    def get_system_stats(self) -> Dict[str, Any]:
        """Get current system statistics"""
        try:
            cpu_percent = psutil.cpu_percent(interval=0.1)
            memory = psutil.virtual_memory()
            disk = psutil.disk_usage('/')
            boot_time = psutil.boot_time()
            
            return {
                'success': True,
                'stats': {
                    'cpu': {
                        'usage_percent': cpu_percent,
                        'count': psutil.cpu_count(),
                        'count_logical': psutil.cpu_count(logical=True)
                    },
                    'memory': {
                        'total': memory.total,
                        'available': memory.available,
                        'used': memory.used,
                        'percent': memory.percent
                    },
                    'disk': {
                        'total': disk.total,
                        'used': disk.used,
                        'free': disk.free,
                        'percent': (disk.used / disk.total) * 100
                    },
                    'system': {
                        'boot_time': boot_time,
                        'process_count': len(psutil.pids())
                    }
                }
            }
        except Exception as e:
            logger.error(f"Error getting system stats: {e}")
            return {'success': False, 'error': str(e)}
    
    def get_monitoring_data(self) -> Dict[str, Any]:
        """Get collected monitoring data"""
        with self._lock:
            return {
                'success': True,
                'data': self.system_data.copy()
            }

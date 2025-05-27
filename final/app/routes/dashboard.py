from flask import Blueprint, render_template, request, jsonify
from app.models.process import Process, ProcessManager
from app.services.scheduler import AdvancedScheduler
from app.services.monitor import SystemMonitor
from app.services.analytics import PerformanceAnalytics
import logging

logger = logging.getLogger(__name__)

dashboard_bp = Blueprint('dashboard', __name__)

# Global instances
process_manager = ProcessManager()
scheduler = AdvancedScheduler()
monitor = SystemMonitor()

@dashboard_bp.route('/')
def dashboard():
    """Main dashboard page"""
    return render_template('dashboard.html')

@dashboard_bp.route('/analyze', methods=['POST'])
def analyze_processes():
    """Analyze processes with selected algorithms"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Parse processes
        processes = []
        for p_data in data.get('processes', []):
            try:
                process = Process(
                    name=str(p_data['name']),
                    arrival_time=int(p_data['arrival_time']),
                    burst_time=int(p_data['burst_time']),
                    priority=int(p_data['priority'])
                )
                processes.append(process)
            except (KeyError, ValueError, TypeError) as e:
                return jsonify({
                    'success': False, 
                    'error': f'Invalid process data: {e}'
                }), 400
        
        if not processes:
            return jsonify({
                'success': False, 
                'error': 'No valid processes provided'
            }), 400
        
        quantum = max(1, int(data.get('quantum', 2)))
        selected_algorithms = data.get('algorithms', [])
        
        if not selected_algorithms:
            return jsonify({
                'success': False, 
                'error': 'No algorithms selected'
            }), 400
        
        # Filter algorithms
        original_algorithms = scheduler.algorithms.copy()
        scheduler.algorithms = {
            k: v for k, v in original_algorithms.items() 
            if k in selected_algorithms
        }
        
        # Analyze
        analysis = scheduler.analyze_algorithms(processes, quantum)
        
        # Restore original algorithms
        scheduler.algorithms = original_algorithms
        
        # Generate recommendations
        recommendations = PerformanceAnalytics.generate_recommendations(analysis)
        analysis['recommendations'] = recommendations
        
        logger.info(f"Analysis completed for {len(processes)} processes")
        
        return jsonify({
            'success': True,
            'analysis': analysis
        })
        
    except Exception as e:
        logger.error(f"Error in analyze_processes: {e}")
        return jsonify({
            'success': False,
            'error': f'Analysis failed: {str(e)}'
        }), 500

@dashboard_bp.route('/load-system-processes')
def load_system_processes():
    """Load current system processes"""
    try:
        limit = max(1, min(50, request.args.get('limit', 10, type=int)))
        filter_user = request.args.get('filter_user', 'true').lower() == 'true'
        
        processes = monitor.get_system_processes(limit=limit, filter_user=filter_user)
        
        return jsonify({
            'success': True,
            'processes': [p.to_dict() for p in processes]
        })
        
    except Exception as e:
        logger.error(f"Error loading system processes: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@dashboard_bp.route('/system-stats')
def get_system_stats():
    """Get current system statistics"""
    try:
        stats = monitor.get_system_stats()
        return jsonify(stats)
    except Exception as e:
        logger.error(f"Error getting system stats: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@dashboard_bp.route('/start-monitoring', methods=['POST'])
def start_monitoring():
    """Start real-time system monitoring"""
    try:
        success = monitor.start_monitoring()
        if success:
            return jsonify({'success': True, 'message': 'Monitoring started'})
        else:
            return jsonify({'success': False, 'error': 'Failed to start monitoring'}), 500
    except Exception as e:
        logger.error(f"Error starting monitoring: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@dashboard_bp.route('/stop-monitoring', methods=['POST'])
def stop_monitoring():
    """Stop real-time system monitoring"""
    try:
        success = monitor.stop_monitoring()
        if success:
            return jsonify({'success': True, 'message': 'Monitoring stopped'})
        else:
            return jsonify({'success': False, 'error': 'Failed to stop monitoring'}), 500
    except Exception as e:
        logger.error(f"Error stopping monitoring: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@dashboard_bp.route('/monitoring-data')
def get_monitoring_data():
    """Get real-time monitoring data"""
    try:
        data = monitor.get_monitoring_data()
        return jsonify(data)
    except Exception as e:
        logger.error(f"Error getting monitoring data: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@dashboard_bp.route('/save-process-set', methods=['POST'])
def save_process_set():
    """Save current process set"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
            
        name = data.get('name', '').strip()
        processes_data = data.get('processes', [])
        
        if not name:
            return jsonify({'success': False, 'error': 'Name is required'}), 400
        
        if not processes_data:
            return jsonify({'success': False, 'error': 'No processes to save'}), 400
        
        # Convert to Process objects and save
        process_objects = []
        for p_data in processes_data:
            try:
                process = Process(
                    name=str(p_data['name']),
                    arrival_time=int(p_data['arrival_time']),
                    burst_time=int(p_data['burst_time']),
                    priority=int(p_data['priority'])
                )
                process_objects.append(process)
            except (KeyError, ValueError, TypeError) as e:
                return jsonify({
                    'success': False, 
                    'error': f'Invalid process data: {e}'
                }), 400
        
        process_manager.processes = process_objects
        process_manager.save_process_set(name)
        
        return jsonify({
            'success': True,
            'message': f'Process set "{name}" saved successfully'
        })
        
    except Exception as e:
        logger.error(f"Error saving process set: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@dashboard_bp.route('/load-process-set/<name>')
def load_process_set(name):
    """Load saved process set"""
    try:
        success = process_manager.load_process_set(name)
        
        if success:
            return jsonify({
                'success': True,
                'processes': process_manager.get_processes_dict()
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Process set not found'
            }), 404
            
    except Exception as e:
        logger.error(f"Error loading process set: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@dashboard_bp.route('/saved-process-sets')
def get_saved_process_sets():
    """Get list of saved process sets"""
    try:
        sets = process_manager.get_saved_sets()
        return jsonify({
            'success': True,
            'sets': sets
        })
    except Exception as e:
        logger.error(f"Error getting saved process sets: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

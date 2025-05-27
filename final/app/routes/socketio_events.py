from flask_socketio import emit, disconnect
from app import socketio
import logging

logger = logging.getLogger(__name__)

@socketio.on('connect')
def handle_connect():
    logger.info("Client connected to SocketIO")
    emit('status', {'msg': 'Connected to Process Scheduler Dashboard'})

@socketio.on('disconnect')
def handle_disconnect():
    logger.info("Client disconnected from SocketIO")

@socketio.on('request_monitoring_data')
def handle_monitoring_request():
    """Handle request for monitoring data"""
    try:
        from app.services.monitor import SystemMonitor
        monitor = SystemMonitor()
        data = monitor.get_monitoring_data()
        emit('monitoring_data', data)
    except Exception as e:
        logger.error(f"Error handling monitoring request: {e}")
        emit('error', {'message': str(e)})

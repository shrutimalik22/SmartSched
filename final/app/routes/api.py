from flask import Blueprint, jsonify, request
import logging

logger = logging.getLogger(__name__)

api_bp = Blueprint('api', __name__)

@api_bp.route('/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Process Scheduler API',
        'version': '1.0.0'
    })

@api_bp.route('/algorithms')
def get_algorithms():
    """Get list of available algorithms"""
    try:
        from app.services.scheduler import AdvancedScheduler
        scheduler = AdvancedScheduler()
        
        return jsonify({
            'success': True,
            'algorithms': list(scheduler.algorithms.keys())
        })
    except Exception as e:
        logger.error(f"Error getting algorithms: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

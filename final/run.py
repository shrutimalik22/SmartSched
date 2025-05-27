from app import create_app, socketio
import eventlet

# Monkey patch for eventlet
eventlet.monkey_patch()

app = create_app()

if __name__ == '__main__':
    print("🚀 Starting Process Scheduler Dashboard...")
    print("📊 Dashboard will be available at: http://localhost:5000")
    socketio.run(
        app, 
        debug=True, 
        host='0.0.0.0', 
        port=5000,
        use_reloader=False  # Disable reloader to prevent SocketIO issues
    )


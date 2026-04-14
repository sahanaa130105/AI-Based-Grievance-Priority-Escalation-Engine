import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from flask_pymongo import PyMongo
from config import config

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = config.SECRET_KEY
    app.config['JWT_SECRET_KEY'] = config.JWT_SECRET_KEY
    app.config['MONGO_URI'] = config.MONGO_URI
    app.config['UPLOAD_FOLDER'] = config.UPLOAD_FOLDER
    app.config['MAX_CONTENT_LENGTH'] = config.MAX_CONTENT_LENGTH
    
    # CORS
    CORS(app, origins=['http://localhost:3000', 'http://127.0.0.1:3000'], supports_credentials=True)
    
    # MongoDB
    mongo = PyMongo(app)
    app.db = mongo.db
    
    # Create admin user if not exists
    with app.app_context():
        setup_admin(app.db)
    
    # Register blueprints
    from routes.auth import auth_bp
    from routes.grievances import grievance_bp
    from routes.analytics import analytics_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(grievance_bp, url_prefix='/api/grievances')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    
    # Serve uploaded files
    @app.route('/uploads/<filename>')
    def uploaded_file(filename):
        return send_from_directory(config.UPLOAD_FOLDER, filename)
    
    @app.route('/api/health')
    def health():
        return jsonify({'status': 'ok', 'message': 'Grievance Engine API is running'})
    
    return app

def setup_admin(db):
    """Create default admin if not exists."""
    from utils.auth import hash_password
    from models.schemas import user_schema
    
    admin_email = 'admin@grievance.com'
    existing = db.users.find_one({'email': admin_email})
    if not existing:
        admin = user_schema('System Admin', admin_email, hash_password('Admin@123'), role='admin')
        db.users.insert_one(admin)
        print(f"✅ Default admin created: {admin_email} / Admin@123")

if __name__ == '__main__':
    # Train models first
    from nlp.train import main as train_models
    import os
    
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
    if not os.path.exists(os.path.join(models_dir, 'category_model.pkl')):
        print("Training NLP models...")
        train_models()
    
    app = create_app()
    app.run(debug=True, port=5000)

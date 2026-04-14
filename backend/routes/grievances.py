from flask import Blueprint, request, jsonify, current_app
from datetime import datetime
import os
from bson import ObjectId
from werkzeug.utils import secure_filename

from models.schemas import grievance_schema, activity_log_schema, escalation_record_schema
from utils.auth import token_required, admin_required
from nlp.predictor import predict_grievance

grievance_bp = Blueprint('grievances', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def serialize_grievance(g):
    """Convert MongoDB document to JSON-serializable dict."""
    if g is None:
        return None
    g['_id'] = str(g['_id'])
    for field in ['created_at', 'updated_at']:
        if field in g and isinstance(g[field], datetime):
            g[field] = g[field].isoformat()
    if 'status_history' in g:
        for item in g['status_history']:
            if 'updated_at' in item and isinstance(item['updated_at'], datetime):
                item['updated_at'] = item['updated_at'].isoformat()
    if 'remarks' in g:
        for r in g['remarks']:
            if 'created_at' in r and isinstance(r['created_at'], datetime):
                r['created_at'] = r['created_at'].isoformat()
    return g

@grievance_bp.route('', methods=['POST'])
@token_required
def submit_grievance():
    try:
        db = current_app.db
        
        title = request.form.get('title') or (request.get_json() or {}).get('title', '')
        description = request.form.get('description') or (request.get_json() or {}).get('description', '')
        
        if not title or not description:
            return jsonify({'error': 'Title and description required'}), 400
        
        # Get user info
        user = db.users.find_one({'_id': ObjectId(request.user_id)})
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Handle file upload
        attachment_path = None
        if 'attachment' in request.files:
            file = request.files['attachment']
            if file and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                upload_dir = current_app.config['UPLOAD_FOLDER']
                os.makedirs(upload_dir, exist_ok=True)
                filepath = os.path.join(upload_dir, filename)
                file.save(filepath)
                attachment_path = f'/uploads/{filename}'
        
        # Get existing complaints for similarity check
        existing = list(db.grievances.find({}, {'complaint_id': 1, 'title': 1, 'description': 1}))
        existing_for_check = [{'complaint_id': g['complaint_id'], 'title': g.get('title',''), 'description': g.get('description','')} for g in existing]
        
        # Run NLP prediction
        prediction = predict_grievance(title, description, existing_for_check)
        
        # Build grievance document
        grievance = grievance_schema(
            title=title,
            description=description,
            user_id=request.user_id,
            user_name=user['name'],
            user_email=user['email'],
            category=prediction['category'],
            priority=prediction['priority'],
            escalation=prediction['escalation'],
            escalation_reasons=prediction['escalation_reasons'],
            department=prediction['department'],
            sentiment_score=prediction['sentiment_score'],
            sentiment_label=prediction['sentiment_label'],
            urgency_keywords=prediction['urgency_keywords'],
            estimated_resolution=prediction['estimated_resolution'],
            is_similar=prediction['is_similar'],
            similarity_score=prediction['similarity_score'],
            similar_complaint_id=prediction['similar_complaint_id'],
            attachment_path=attachment_path
        )
        
        result = db.grievances.insert_one(grievance)
        
        # Log escalation if needed
        if prediction['escalation'] == 'Yes':
            esc_record = escalation_record_schema(
                grievance['complaint_id'],
                ', '.join(prediction['escalation_reasons'])
            )
            db.escalations.insert_one(esc_record)
        
        # Log activity
        log = activity_log_schema(grievance['complaint_id'], 'SUBMITTED', user['name'], 'Grievance submitted by user')
        db.activity_logs.insert_one(log)
        
        grievance['_id'] = str(result.inserted_id)
        grievance = serialize_grievance(grievance)
        
        return jsonify({
            'message': 'Grievance submitted successfully',
            'grievance': grievance,
            'prediction': prediction,
            'similar_warning': 'A similar grievance may already exist.' if prediction['is_similar'] else None
        }), 201
        
    except Exception as e:
        import traceback
        return jsonify({'error': str(e), 'trace': traceback.format_exc()}), 500

@grievance_bp.route('', methods=['GET'])
@admin_required
def get_all_grievances():
    try:
        db = current_app.db
        
        # Query params
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        category = request.args.get('category')
        priority = request.args.get('priority')
        status = request.args.get('status')
        escalation = request.args.get('escalation')
        department = request.args.get('department')
        search = request.args.get('search')
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = int(request.args.get('sort_order', -1))
        
        query = {}
        if category: query['category'] = category
        if priority: query['priority'] = priority
        if status: query['status'] = status
        if escalation: query['escalation'] = escalation
        if department: query['department'] = department
        if search:
            query['$or'] = [
                {'title': {'$regex': search, '$options': 'i'}},
                {'description': {'$regex': search, '$options': 'i'}},
                {'complaint_id': {'$regex': search, '$options': 'i'}},
                {'user_name': {'$regex': search, '$options': 'i'}}
            ]
        
        total = db.grievances.count_documents(query)
        skip = (page - 1) * limit
        
        grievances = list(db.grievances.find(query).sort(sort_by, sort_order).skip(skip).limit(limit))
        grievances = [serialize_grievance(g) for g in grievances]
        
        return jsonify({
            'grievances': grievances,
            'total': total,
            'page': page,
            'pages': (total + limit - 1) // limit
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/my', methods=['GET'])
@token_required
def get_my_grievances():
    try:
        db = current_app.db
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 10))
        skip = (page - 1) * limit
        
        query = {'user_id': request.user_id}
        total = db.grievances.count_documents(query)
        grievances = list(db.grievances.find(query).sort('created_at', -1).skip(skip).limit(limit))
        grievances = [serialize_grievance(g) for g in grievances]
        
        return jsonify({
            'grievances': grievances,
            'total': total,
            'page': page,
            'pages': (total + limit - 1) // limit
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/<complaint_id>', methods=['GET'])
@token_required
def get_grievance(complaint_id):
    try:
        db = current_app.db
        grievance = db.grievances.find_one({'complaint_id': complaint_id})
        if not grievance:
            return jsonify({'error': 'Grievance not found'}), 404
        
        # Allow access to own grievances or admin
        if request.user_role != 'admin' and grievance['user_id'] != request.user_id:
            return jsonify({'error': 'Access denied'}), 403
        
        return jsonify({'grievance': serialize_grievance(grievance)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/track/<complaint_id>', methods=['GET'])
def track_grievance(complaint_id):
    """Public tracking endpoint - no auth required."""
    try:
        db = current_app.db
        grievance = db.grievances.find_one({'complaint_id': complaint_id}, {
            'complaint_id': 1, 'title': 1, 'status': 1, 'category': 1, 'priority': 1,
            'department': 1, 'estimated_resolution': 1, 'escalation': 1,
            'created_at': 1, 'updated_at': 1, 'status_history': 1
        })
        if not grievance:
            return jsonify({'error': 'Complaint ID not found'}), 404
        return jsonify({'grievance': serialize_grievance(grievance)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/<complaint_id>/status', methods=['PUT'])
@admin_required
def update_status(complaint_id):
    try:
        db = current_app.db
        data = request.get_json()
        new_status = data.get('status')
        note = data.get('note', '')
        
        valid_statuses = ['Pending', 'In Progress', 'Resolved', 'Escalated', 'Closed']
        if new_status not in valid_statuses:
            return jsonify({'error': f'Invalid status. Must be one of: {valid_statuses}'}), 400
        
        grievance = db.grievances.find_one({'complaint_id': complaint_id})
        if not grievance:
            return jsonify({'error': 'Grievance not found'}), 404
        
        status_entry = {
            'status': new_status,
            'updated_at': datetime.utcnow(),
            'updated_by': request.user_email,
            'note': note
        }
        
        db.grievances.update_one(
            {'complaint_id': complaint_id},
            {
                '$set': {'status': new_status, 'updated_at': datetime.utcnow()},
                '$push': {'status_history': status_entry}
            }
        )
        
        log = activity_log_schema(complaint_id, f'STATUS_UPDATED:{new_status}', request.user_email, note)
        db.activity_logs.insert_one(log)
        
        return jsonify({'message': 'Status updated successfully', 'status': new_status})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/<complaint_id>/remarks', methods=['POST'])
@admin_required
def add_remarks(complaint_id):
    try:
        db = current_app.db
        data = request.get_json()
        remark_text = data.get('remark', '').strip()
        
        if not remark_text:
            return jsonify({'error': 'Remark text required'}), 400
        
        remark = {
            'text': remark_text,
            'added_by': request.user_email,
            'created_at': datetime.utcnow()
        }
        
        db.grievances.update_one(
            {'complaint_id': complaint_id},
            {'$push': {'remarks': remark}, '$set': {'updated_at': datetime.utcnow()}}
        )
        
        log = activity_log_schema(complaint_id, 'REMARK_ADDED', request.user_email, remark_text[:100])
        db.activity_logs.insert_one(log)
        
        return jsonify({'message': 'Remark added successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/escalated', methods=['GET'])
@admin_required
def get_escalated():
    try:
        db = current_app.db
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        skip = (page - 1) * limit
        
        query = {'escalation': 'Yes'}
        total = db.grievances.count_documents(query)
        grievances = list(db.grievances.find(query).sort('created_at', -1).skip(skip).limit(limit))
        grievances = [serialize_grievance(g) for g in grievances]
        
        return jsonify({'grievances': grievances, 'total': total})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@grievance_bp.route('/<complaint_id>/assign', methods=['PUT'])
@admin_required
def assign_grievance(complaint_id):
    try:
        db = current_app.db
        data = request.get_json()
        
        update = {'updated_at': datetime.utcnow()}
        if 'department' in data:
            update['department'] = data['department']
        if 'assignee' in data:
            update['assignee'] = data['assignee']
        
        db.grievances.update_one({'complaint_id': complaint_id}, {'$set': update})
        
        log = activity_log_schema(complaint_id, 'ASSIGNED', request.user_email, str(data))
        db.activity_logs.insert_one(log)
        
        return jsonify({'message': 'Assignment updated'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

from flask import Blueprint, jsonify, current_app
from datetime import datetime, timedelta
from utils.auth import admin_required

analytics_bp = Blueprint('analytics', __name__)

def serialize_log(log):
    log['_id'] = str(log['_id'])
    if 'timestamp' in log and isinstance(log['timestamp'], datetime):
        log['timestamp'] = log['timestamp'].isoformat()
    return log

@analytics_bp.route('/overview', methods=['GET'])
@admin_required
def get_overview():
    try:
        db = current_app.db
        
        total = db.grievances.count_documents({})
        pending = db.grievances.count_documents({'status': 'Pending'})
        in_progress = db.grievances.count_documents({'status': 'In Progress'})
        resolved = db.grievances.count_documents({'status': 'Resolved'})
        escalated = db.grievances.count_documents({'escalation': 'Yes'})
        critical = db.grievances.count_documents({'priority': 'Critical'})
        closed = db.grievances.count_documents({'status': 'Closed'})
        
        return jsonify({
            'total': total,
            'pending': pending,
            'in_progress': in_progress,
            'resolved': resolved,
            'escalated': escalated,
            'critical': critical,
            'closed': closed
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/category', methods=['GET'])
@admin_required
def category_analytics():
    try:
        db = current_app.db
        pipeline = [
            {'$group': {'_id': '$category', 'count': {'$sum': 1}}},
            {'$sort': {'count': -1}}
        ]
        result = list(db.grievances.aggregate(pipeline))
        data = [{'category': r['_id'], 'count': r['count']} for r in result if r['_id']]
        return jsonify({'data': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/priority', methods=['GET'])
@admin_required
def priority_analytics():
    try:
        db = current_app.db
        pipeline = [
            {'$group': {'_id': '$priority', 'count': {'$sum': 1}}},
            {'$sort': {'count': -1}}
        ]
        result = list(db.grievances.aggregate(pipeline))
        data = [{'priority': r['_id'], 'count': r['count']} for r in result if r['_id']]
        return jsonify({'data': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/department', methods=['GET'])
@admin_required
def department_analytics():
    try:
        db = current_app.db
        pipeline = [
            {'$group': {'_id': '$department', 'count': {'$sum': 1}}},
            {'$sort': {'count': -1}}
        ]
        result = list(db.grievances.aggregate(pipeline))
        data = [{'department': r['_id'], 'count': r['count']} for r in result if r['_id']]
        return jsonify({'data': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/status', methods=['GET'])
@admin_required
def status_analytics():
    try:
        db = current_app.db
        pipeline = [
            {'$group': {'_id': '$status', 'count': {'$sum': 1}}}
        ]
        result = list(db.grievances.aggregate(pipeline))
        data = [{'status': r['_id'], 'count': r['count']} for r in result if r['_id']]
        return jsonify({'data': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/monthly', methods=['GET'])
@admin_required
def monthly_trends():
    try:
        db = current_app.db
        
        # Last 6 months
        months_data = []
        now = datetime.utcnow()
        
        for i in range(5, -1, -1):
            month_start = (now.replace(day=1) - timedelta(days=i * 30)).replace(day=1, hour=0, minute=0, second=0)
            if month_start.month == 12:
                month_end = month_start.replace(year=month_start.year + 1, month=1)
            else:
                month_end = month_start.replace(month=month_start.month + 1)
            
            count = db.grievances.count_documents({
                'created_at': {'$gte': month_start, '$lt': month_end}
            })
            
            months_data.append({
                'month': month_start.strftime('%b %Y'),
                'count': count
            })
        
        return jsonify({'data': months_data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/recent-activity', methods=['GET'])
@admin_required
def recent_activity():
    try:
        db = current_app.db
        logs = list(db.activity_logs.find().sort('timestamp', -1).limit(15))
        logs = [serialize_log(l) for l in logs]
        return jsonify({'data': logs})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/sentiment', methods=['GET'])
@admin_required
def sentiment_analytics():
    try:
        db = current_app.db
        pipeline = [
            {'$group': {'_id': '$sentiment_label', 'count': {'$sum': 1}}}
        ]
        result = list(db.grievances.aggregate(pipeline))
        data = [{'label': r['_id'], 'count': r['count']} for r in result if r['_id']]
        return jsonify({'data': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

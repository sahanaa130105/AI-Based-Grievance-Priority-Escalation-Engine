from datetime import datetime
import uuid

def generate_complaint_id():
    """Generate a unique complaint ID like GRV-2024-XXXX"""
    year = datetime.now().year
    unique = str(uuid.uuid4())[:6].upper()
    return f"GRV-{year}-{unique}"

def user_schema(name, email, password_hash, role='user'):
    return {
        'name': name,
        'email': email,
        'password': password_hash,
        'role': role,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }

def grievance_schema(
    title, description, user_id, user_name, user_email,
    category, priority, escalation, escalation_reasons, department,
    sentiment_score, sentiment_label, urgency_keywords,
    estimated_resolution, is_similar, similarity_score, similar_complaint_id,
    attachment_path=None
):
    return {
        'complaint_id': generate_complaint_id(),
        'title': title,
        'description': description,
        'user_id': str(user_id),
        'user_name': user_name,
        'user_email': user_email,
        'category': category,
        'priority': priority,
        'escalation': escalation,
        'escalation_reasons': escalation_reasons,
        'department': department,
        'status': 'Pending',
        'sentiment_score': sentiment_score,
        'sentiment_label': sentiment_label,
        'urgency_keywords': urgency_keywords,
        'estimated_resolution': estimated_resolution,
        'similarity_score': similarity_score,
        'similar_to': similar_complaint_id,
        'is_similar': is_similar,
        'attachment_path': attachment_path,
        'remarks': [],
        'status_history': [
            {
                'status': 'Pending',
                'updated_at': datetime.utcnow(),
                'updated_by': 'System',
                'note': 'Complaint submitted and under review'
            }
        ],
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }

def activity_log_schema(grievance_id, action, actor, details=''):
    return {
        'grievance_id': grievance_id,
        'action_performed': action,
        'actor': actor,
        'details': details,
        'timestamp': datetime.utcnow()
    }

def escalation_record_schema(grievance_id, escalation_reason):
    return {
        'grievance_id': grievance_id,
        'escalation_reason': escalation_reason,
        'escalation_time': datetime.utcnow()
    }

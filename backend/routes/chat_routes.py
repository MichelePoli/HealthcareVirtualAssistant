from flask import Blueprint, request, jsonify
from services.rag_service import get_rag_response
from models import db, ChatHistory

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/ask', methods=['POST'])
def ask_assistant():
    data = request.get_json()
    message = data.get('message')
    patient_id = data.get('patient_id') # Optional
    
    if not message:
        return jsonify({'error': 'Message is required'}), 400

    try:
        # 1. Save User Message
        user_msg = ChatHistory(patient_id=patient_id, role='user', content=message)
        db.session.add(user_msg)
        
        # 2. Get AI Insights (RAG + Triage)
        response_data = get_rag_response(message)
        answer = response_data['answer']
        
        from services.rag_service import get_triage_info, get_semantic_doctor_recommendation
        from models import Doctor
        
        triage = get_triage_info(message)
        
        # 3. Semantic Doctor Recommendation
        all_doctors = Doctor.query.all()
        recommended_doc = get_semantic_doctor_recommendation(message, all_doctors)
        
        recommendation = None
        if recommended_doc:
            recommendation = {
                'text': f"I analyzed your request. I recommend consulting Dr. {recommended_doc.last_name} ({recommended_doc.specialization}).",
                'doctor': recommended_doc.to_dict()
            }
            # Append recommendation for chat context if it's very relevant
            answer += f"\n\n[Medical Advice]: It seems your symptoms fall under the expertise of a {recommended_doc.specialization}. I found Dr. {recommended_doc.last_name} available."

        # 4. Save Assistant Response
        assistant_msg = ChatHistory(patient_id=patient_id, role='assistant', content=answer)
        db.session.add(assistant_msg)
        
        db.session.commit()
        
        return jsonify({
            'response': answer,
            'context': response_data['source_documents'],
            'recommendation': recommendation,
            'triage': triage
        })
        
    except Exception as e:
        # If DB fails (like vector store connection), allow graceful degradation or just error out
        return jsonify({'error': str(e)}), 500

@chat_bp.route('/history/<int:patient_id>', methods=['GET'])
def get_chat_history(patient_id):
    history = ChatHistory.query.filter_by(patient_id=patient_id).order_by(ChatHistory.timestamp.asc()).all()
    return jsonify([h.to_dict() for h in history])

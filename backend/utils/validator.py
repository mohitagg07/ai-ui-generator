"""Code validation utilities"""
import re

def validate_code(code: str):
    errors = []
    if 'eval(' in code: errors.append("eval() not allowed")
    if 'dangerouslySetInnerHTML' in code: errors.append("dangerouslySetInnerHTML not allowed")
    if 'import' not in code: errors.append("Missing imports")
    if 'export default' not in code: errors.append("Missing export")
    return len(errors) == 0, errors

def sanitize_user_input(text: str):
    return text.replace("SYSTEM:", "").replace("Assistant:", "")[:2000].strip()

def format_validation_report(is_valid: bool, errors: list):
    return "✅ Valid" if is_valid else f"❌ Errors: {', '.join(errors)}"

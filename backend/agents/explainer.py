"""
Explainer Agent - Powered by Groq
Generates human-readable explanations
"""

import json
from groq import Groq

EXPLAINER_SYSTEM_PROMPT = """You are a UI/UX expert who explains design decisions in clear, friendly language.

Your explanations should:
1. Be concise yet informative (3-4 sentences)
2. Use friendly, conversational tone
3. Reference specific component choices
4. Explain layout and UX decisions
5. Highlight key features

Format with these sections:
**Component Selection**: Which components and why
**Layout & Structure**: How elements are organized
**Key Features**: Important functionality

Keep it professional yet approachable.
"""

class ExplainerAgent:
    def __init__(self, api_key: str):
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.1-8b-instant"  # Fast model for explanations
    
    def generate_explanation(self, user_request, plan, code):
        """Generates human-readable explanation"""
        user_message = f"""Explain this UI generation:

USER REQUEST: "{user_request}"

PLAN:
{json.dumps(plan, indent=2)}

Provide a clear, friendly explanation in 3-4 sentences using these sections:
**Component Selection**:
**Layout & Structure**:
**Key Features**:"""
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": EXPLAINER_SYSTEM_PROMPT},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.7,
                max_tokens=500
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            print(f"[EXPLAINER ERROR]: {str(e)}")
            components = plan.get("components_needed", [])
            return f"""**Component Selection**: 
Used {', '.join(components) if components else 'core components'} to build the requested interface.

**Layout & Structure**: 
Organized components based on your request: "{user_request}"

**Key Features**: 
Generated a functional UI that meets your specifications."""
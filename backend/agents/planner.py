"""
Planner Agent - Powered by Groq
Uses llama-3.3-70b-versatile (latest model)
"""

import json
from groq import Groq
from components.registry import get_component_schema, get_component_examples

PLANNER_SYSTEM_PROMPT = """You are an expert UI/UX Planning Agent. Your role is to analyze user requests and create structured UI plans.

AVAILABLE COMPONENTS (you MUST use ONLY these):
{component_schema}

COMPONENT EXAMPLES:
{component_examples}

YOUR TASK:
1. Understand the user's intent completely
2. Select appropriate components from the allowed list
3. Design an optimal layout structure
4. Create a detailed, structured plan

RULES:
- ONLY use components from the available list
- NO custom components allowed
- NO inline styles or custom CSS
- Focus on composition and user experience
- Be specific about props and content

OUTPUT FORMAT (valid JSON only):
{{
  "intent_summary": "Clear summary of user's goal",
  "components_needed": ["ComponentName1", "ComponentName2"],
  "layout_structure": {{
    "type": "main_container",
    "children": []
  }},
  "reasoning": "Detailed explanation of why these choices were made"
}}

CRITICAL: Output ONLY valid JSON. No markdown, no code blocks, no extra text.
"""

class PlannerAgent:
    def __init__(self, api_key: str):
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.3-70b-versatile"  # Latest working model
    
    def create_plan(self, user_request, current_code=None):
        """Creates a structured plan from user intent"""
        schema = get_component_schema()
        examples = get_component_examples()
        
        system_prompt = PLANNER_SYSTEM_PROMPT.format(
            component_schema=json.dumps(schema, indent=2),
            component_examples=json.dumps(examples, indent=2)
        )
        
        user_message = f"""Create a UI plan for: {user_request}

Output ONLY valid JSON with the structure:
{{
  "intent_summary": "...",
  "components_needed": [...],
  "layout_structure": {{}},
  "reasoning": "..."
}}"""
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                response_format={"type": "json_object"},
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            plan = json.loads(content)
            
            # Validate required keys
            if "intent_summary" not in plan:
                plan["intent_summary"] = user_request
            if "components_needed" not in plan:
                plan["components_needed"] = ["Card"]
            if "layout_structure" not in plan:
                plan["layout_structure"] = {}
            if "reasoning" not in plan:
                plan["reasoning"] = "UI plan created"
                
            return plan
            
        except Exception as e:
            print(f"[PLANNER ERROR]: {str(e)}")
            return {
                "intent_summary": user_request,
                "components_needed": ["Card"],
                "layout_structure": {},
                "reasoning": f"Error: {str(e)}",
                "error": str(e)
            }
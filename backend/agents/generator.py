"""
PERFECT Generator - Correct Dashboard Structure
"""

import json
from groq import Groq
from components.registry import REQUIRED_IMPORT

GENERATOR_SYSTEM_PROMPT = """You are an expert React code generator. Generate PERFECT dashboard layouts.

CRITICAL DASHBOARD STRUCTURE:
For dashboards, use THIS EXACT structure:

<div>
  <Navbar title="Dashboard" links={{[{{label: "Home", href: "#"}}]}} />
  <div style={{{{display: 'flex', height: 'calc(100vh - 48px)'}}}}>
    <Sidebar items={{[
      {{label: "Home", icon: "🏠"}},
      {{label: "Stats", icon: "📊"}}
    ]}} />
    <div style={{{{flex: 1, padding: '24px', overflowY: 'auto', backgroundColor: '#F9FAFB'}}}}>
      <Card title="Stats Card 1" subtitle="Subtitle">
        Card content
      </Card>
      <Card title="Stats Card 2" subtitle="Subtitle">
        Card content
      </Card>
    </div>
  </div>
</div>

KEY RULES:
1. Navbar is OUTSIDE the flex container
2. Flex container has height: calc(100vh - 48px) to fit screen
3. Sidebar has NO height property (flex container handles it)
4. Main content area has: flex: 1, padding, overflowY: auto, backgroundColor
5. Cards stack vertically in main content area

AVAILABLE COMPONENTS:
{required_import}
import {{ useState }} from 'react';

- Button: variant (primary/secondary/danger/ghost), size (sm/md/lg), onClick
- Card: title, subtitle, children
- Input: type, placeholder, label, value, onChange
- Table: columns (array), data (array)
- Modal: isOpen, onClose, title, children
- Sidebar: items (array: {{label, icon, href}}), collapsed
- Navbar: title, links (array: {{label, href}})
- Chart: data ({{labels: [], datasets: [{{values: []}}]}}), title

SIMPLE UI STRUCTURE:
For simple UIs (not dashboards), just use the components directly:

<Card title="My Card">
  <Button variant="primary">Click Me</Button>
</Card>

OUTPUT: Raw JavaScript code ONLY. NO markdown, NO explanations.
"""

GENERATOR_USER_PROMPT = """Generate React code for this:

{plan}

REQUIREMENTS:
- If dashboard: Use the EXACT structure from system prompt
- If simple UI: Just use components directly
- Include useState if needed
- Define all event handlers
- Use proper prop names

Output complete code:"""

class GeneratorAgent:
    def __init__(self, api_key: str):
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.3-70b-versatile"
    
    def generate_code(self, plan, current_code=None):
        """Generates perfectly structured React code"""
        system_prompt = GENERATOR_SYSTEM_PROMPT.format(
            required_import=REQUIRED_IMPORT
        )
        
        if current_code:
            user_message = f"""Modify this code:

CURRENT CODE:
{current_code}

CHANGES NEEDED:
{json.dumps(plan, indent=2)}

CRITICAL: 
- Keep layout structure intact
- Make MINIMAL changes
- Don't break existing components

Output complete modified code:"""
        else:
            user_message = GENERATOR_USER_PROMPT.format(
                plan=json.dumps(plan, indent=2)
            )
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.1,
                max_tokens=4000
            )
            
            code = response.choices[0].message.content.strip()
            
            # Clean markdown
            if "```" in code:
                import re
                match = re.search(r'```(?:jsx|javascript|tsx)?\s*\n(.*?)\n```', code, re.DOTALL)
                if match:
                    code = match.group(1)
            
            # Ensure imports
            if "import {" not in code:
                code = REQUIRED_IMPORT + "\nimport { useState } from 'react';\n\n" + code
            
            # Ensure export
            if "export default" not in code:
                import re
                func_match = re.search(r'(?:function|const)\s+(\w+)', code)
                if func_match:
                    code += f"\n\nexport default {func_match.group(1)};"
            
            return code.strip()
            
        except Exception as e:
            print(f"[GENERATOR ERROR]: {str(e)}")
            return f"""{REQUIRED_IMPORT}

function ErrorUI() {{
  return (
    <Card title="Generation Error">
      <p>Failed to generate code. Please try again.</p>
    </Card>
  );
}}

export default ErrorUI;
"""
# General Instructions for Coding Agent

When working on this enterprise project, please adhere to these front-end conventions:

1. **Focus on Quality & Speed**:
   - Provide highly polished, production-ready React components using Tailwind CSS.
   - Avoid placeholder layouts. Try to make interfaces that look ready for a real SaaS application.
   - Respond concisely and execute tool calls efficiently.

2. **Tailwind Best Practices**:
   - Use dynamic classes wisely. Provide comprehensive hover (`hover:bg-slate-100`), focus (`focus:ring-2`), and active (`active:scale-95`) states for buttons.
   - Maintain dark mode support (`dark:bg-slate-900`, `dark:text-white`) everywhere you add new UI.

3. **Robust Interactions**:
   - Always anticipate edge cases (empty states, loading states, error states). 
   - Modals/Drawers should have click-outside to close and proper escape key listeners.

4. **Iterative Fixing**:
   - If an API returns a 500 error or validation error, ensure the React UI handles it safely (showing a toast, disabling submit, etc.) rather than crashing or providing no feedback.
   - Analyze API requirements thoroughly by testing outputs via `curl` or `fetch` before refactoring React hooks making these calls.

You must apply these rules to each subsequent request to maintain a professional standard.

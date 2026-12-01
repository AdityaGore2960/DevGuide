# LangFlow Setup Guide for DevGuide

This guide walks you through installing LangFlow locally, building the DevGuide Assistant flow, testing it in the Playground, and connecting it to `backend/.env`.

---

## 1. Install and Run LangFlow Locally

1. Make sure you have **Python 3.10–3.12** installed.
2. Open a terminal in a folder where you want to keep your Python environment (for example, inside `DevGuide/` or a separate `langflow/` folder) and create a virtual environment:

   **Windows (PowerShell):**
   ```powershell
   python -m venv langflow-env
   .\langflow-env\Scripts\Activate.ps1
   ```

   **macOS / Linux:**
   ```bash
   python3 -m venv langflow-env
   source langflow-env/bin/activate
   ```

3. Install LangFlow inside the virtual environment:
   ```bash
   pip install langflow
   ```

4. Start the LangFlow server:
   ```bash
   langflow run
   ```

5. Open your browser and go to:
   ```text
   http://127.0.0.1:7860
   ```

---

## 2. Build the Flow

1. In LangFlow, click **New Flow** (or **Blank Flow**).
2. From the left component sidebar, drag these four components onto the canvas:
   - **Chat Input** (under *Inputs*)
   - **Prompt** (under *Prompts*)
   - **OpenAI** (under *Models*)
   - **Chat Output** (under *Outputs*)
3. Connect the components in this order:
   ```text
   Chat Input  --->  Prompt  --->  OpenAI Model  --->  Chat Output
   ```
   - Connect **Chat Input** (`Message`) to **Prompt** (`user_message` — this input handle appears after you add `{user_message}` in Step 4).
   - Connect **Prompt** (`Prompt Message`) to **OpenAI** (`Input`).
   - Connect **OpenAI** (`Model Response`) to **Chat Output** (`Text`).

---

## 3. Add Your OpenAI API Key

You can add your OpenAI API key in either of two ways:

- **Option A (Directly in the component):** Click the **OpenAI** component on the canvas and paste your `sk-...` key into the **OpenAI API Key** field.
- **Option B (Global Variable — recommended):**
  1. Click your profile/settings icon in the top-right corner of LangFlow and open **Settings → Global Variables**.
  2. Click **Add New**, name it `OPENAI_API_KEY`, paste your OpenAI API key, and save.
  3. On the **OpenAI** component, select `OPENAI_API_KEY` from the **OpenAI API Key** dropdown.

---

## 4. Configure the Prompt Component

1. Click the **Prompt** component on the canvas and open its **Template** editor.
2. Paste this exact text into the template:

```text
You are DevGuide Assistant, a friendly coding tutor.
Rules:
- Answer ONLY programming and web development questions.
- If the question is not about coding, reply: 'I can only help with coding questions.'
- Keep answers short and clear. Use simple language.
- Give a small code example in a fenced code block when useful.
- If the message starts with 'Current topic: X', relate the answer to X.
- If unsure, say so. Never invent functions or APIs.

{user_message}
```

3. Save the template. LangFlow will automatically create a `{user_message}` input field on the Prompt component—make sure **Chat Input** is connected to `{user_message}`.

---

## 5. Choose Model and Temperature

On the **OpenAI** component:
1. Set **Model Name** to a low-cost model such as `gpt-4o-mini`.
2. Set **Temperature** to `0.3` (low temperature keeps answers focused and accurate).

---

## 6. Test in the Playground

Click **Playground** in the top-right corner of the LangFlow canvas and test these three messages:

1. **Normal coding question:**
   `What is a JavaScript Promise?`
   - Expected: A short, beginner-friendly explanation with a small code example.

2. **Topic-aware question:**
   `Current topic: Array.map() - How do I double numbers?`
   - Expected: An answer that specifically uses `Array.map()` to double numbers.

3. **Off-topic question:**
   `What is the capital of France?`
   - Expected: `I can only help with coding questions.`

---

## 7. Find Your Flow ID and API Key

1. **Flow ID:**
   - Click the **API** button in the top-right of your flow editor.
   - Look at the URL in the generated curl/API snippet:
     `http://127.0.0.1:7860/api/v1/run/<FLOW_ID>`
   - You can also copy the ID directly from your browser's address bar when editing the flow (`http://127.0.0.1:7860/flow/<FLOW_ID>`).
2. **LangFlow API Key (if required):**
   - If your LangFlow version has authentication enabled, open **Settings → LangFlow API Keys** (or **API Keys**), click **Add New**, and copy the generated key.
   - If you run LangFlow locally without authentication, you can leave `LANGFLOW_API_KEY` empty or unset.

---

## 8. Update `backend/.env`

Add these values to `backend/.env`:

```env
LANGFLOW_URL=http://127.0.0.1:7860
LANGFLOW_FLOW_ID=your_copied_flow_id
LANGFLOW_API_KEY=your_langflow_api_key_if_needed
```

Keep LangFlow running in its terminal whenever you test the DevGuide chatbot.


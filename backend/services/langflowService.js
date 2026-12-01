const axios = require('axios');

let printedRawResponse = false;

// Extract the assistant reply text from the LangFlow response object
function getReplyText(response) {
  const data = response && response.data ? response.data : null;

  if (process.env.NODE_ENV !== 'production' && !printedRawResponse) {
    console.log('LangFlow raw response:', JSON.stringify(data, null, 2));
    printedRawResponse = true;
  }

  const firstOutput = data && Array.isArray(data.outputs) ? data.outputs[0] : null;
  const innerOutput = firstOutput && Array.isArray(firstOutput.outputs) ? firstOutput.outputs[0] : null;
  const messageObj = innerOutput && innerOutput.results ? innerOutput.results.message : null;
  const text = messageObj && typeof messageObj.text === 'string' ? messageObj.text : '';

  if (!text) {
    throw new Error('Reply text not found in LangFlow response');
  }

  return text;
}

// Send a message to the LangFlow API and return the reply text
async function askLangflow(message) {
  const langflowUrl = (process.env.LANGFLOW_URL || '').replace(/\/+$/, '');
  const flowId = process.env.LANGFLOW_FLOW_ID || '';
  const apiKey = process.env.LANGFLOW_API_KEY || '';

  if (!langflowUrl || !flowId) {
    throw new Error('LANGFLOW_URL or LANGFLOW_FLOW_ID is not configured');
  }

  const url = langflowUrl + '/api/v1/run/' + flowId;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['x-api-key'] = apiKey;
  }

  const response = await axios.post(
    url,
    {
      input_value: message,
      input_type: 'chat',
      output_type: 'chat',
    },
    {
      headers: headers,
      timeout: 30000,
    }
  );

  return getReplyText(response);
}

module.exports = {
  askLangflow,
};


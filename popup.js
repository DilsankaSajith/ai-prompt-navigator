const list = document.getElementById('list');
const promptCount = document.getElementById('prompt-count');
const platform = document.getElementById('platform');
const logo = document.getElementById('main-logo');

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab || !tab.url) return;
  const url = new URL(tab.url);
  const hostname = url.hostname;
  console.log(hostname);
  changeAppearance(hostname);
});

function changeAppearance(hostname) {
  console.log(hostname);
  if (
    hostname.includes('chat.openai.com') ||
    hostname.includes('chatgpt.com')
  ) {
    platform.innerText = 'ChatGPT';
    logo.src = '/chatgpt.png';
  } else if (hostname.includes('deepseek.com')) {
    platform.innerText = 'Deepseek';
    logo.src = '/deepseek.png';
  }
}

function logPrompts() {
  chrome.storage.local.get(['prompts'], (result) => {
    const prompts = result.prompts || [];

    if (prompts.length) {
      promptCount.textContent = prompts.length;
      prompts.forEach((prompt) => {
        // Create the div element
        const div = document.createElement('div');
        div.className = 'prompt';
        div.textContent = prompt.text.slice(0, 80);
        list.appendChild(div);

        // Sending signal to the content script
        div.onclick = () => {
          chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
            chrome.tabs.sendMessage(tab.id, {
              type: 'SCROLL_TO_PROMPT',
              index: prompt.index,
            });
          });
        };
      });
    } else {
      list.textContent = 'Loading...';
    }
  });
}
logPrompts();
// changeAppearance();

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.prompts) {
    logPrompts();
  }
});

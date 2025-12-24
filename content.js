let prompts = [];
let currentUrl = window.location.href;
let selector;

function savePrompts() {
  chrome.storage.local.set({ prompts });
}

function resetPrompts() {
  prompts = [];
  savePrompts();
}

function detectSelector() {
  const hostname = window.location.hostname;
  if (
    hostname.includes('chat.openai.com') ||
    hostname.includes('chatgpt.com')
  ) {
    return 'user-message-bubble-color';
  } else if (hostname.includes('deepseek.com')) {
    return 'fbb737a4';
  } else {
    return null;
  }
}

function capturePromptElements() {
  selector = detectSelector();

  if (!selector) return;

  // Listen for changes happens in the DOM
  const observer = new MutationObserver(() => {
    if (window.location.href !== currentUrl) {
      console.log('URL changed, resetting prompts');
      currentUrl = window.location.href;
      resetPrompts();
    }

    const userPromptElements = Array.from(
      document.getElementsByClassName(selector)
    );
    userPromptElements.forEach((element, index) => {
      const exists = prompts.some(
        (p) => p.index === index && p.text === element.innerText.trim()
      );

      if (!exists) {
        prompts.push({
          id: crypto.randomUUID(),
          text: element.innerText.trim(),
          index,
        });
      }
    });
    savePrompts();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

capturePromptElements();

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'SCROLL_TO_PROMPT') {
    const elements = document.getElementsByClassName(selector);
    const element = elements[message.index];

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }

    element.style.outline = '2px solid red';
    setTimeout(() => (element.style.outline = ''), 3000);
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TAB_CHANGED') {
    console.log('Tab changed, resetting prompts');
    resetPrompts();
    currentUrl = window.location.href;
  }
});

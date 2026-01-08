
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateSelection",
    title: "Translate to Darija",
    contexts: ["selection"]
  });
});


chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translateSelection" && info.selectionText) {
    
    chrome.storage.local.set({ 
      selectedText: info.selectionText,
      autoTranslate: true 
    }, () => {
     
      chrome.sidePanel.open({ tabId: tab.id });
    });
  }
});


chrome.action.onClicked.addListener((tab) => {
  
  chrome.storage.local.set({ autoTranslate: false });
  chrome.sidePanel.open({ tabId: tab.id });
});
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "TEXT_SELECTED" && msg.text) {
    chrome.storage.local.set({
      selectedText: msg.text,
      autoTranslate: true
    }, () => {
      const tabId = sender?.tab?.id;
      if (tabId) {
        chrome.sidePanel.open({ tabId: tabId });
      } else {
        
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0]) chrome.sidePanel.open({ tabId: tabs[0].id });
        });
      }
    });
  }
});

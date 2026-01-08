document.addEventListener("DOMContentLoaded", async () => {
  console.log("Side panel loaded - checking for auto-translate...");
  
 
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (changes.selectedText || changes.autoTranslate) {
      console.log("Storage changed:", changes);
      checkAndAutoTranslate();
    }
  });
  

  await checkAndAutoTranslate();
  

  document.getElementById("translateBtn").addEventListener("click", async () => {
    const text = document.getElementById("input").value.trim();
    if (!text) {
      showError("Please enter some text");
      return;
    }
    await translateText(text);
  });
  
  document.getElementById("clearBtn")?.addEventListener("click", () => {
    document.getElementById("input").value = "";
    hideTranslation();
    hideError();
    chrome.storage.local.remove(["selectedText", "autoTranslate"]);
  });
  

  document.getElementById("copyBtn")?.addEventListener("click", async () => {
    const translationCard = document.getElementById("translationCard");
    if (translationCard.textContent && !translationCard.classList.contains("hidden")) {
      try {
        await navigator.clipboard.writeText(translationCard.textContent);
        showTemporaryMessage("✓ Copied!");
      } catch (err) {
        showError("Failed to copy");
      }
    }
  });
});

async function checkAndAutoTranslate() {
  const data = await chrome.storage.local.get(["selectedText", "autoTranslate"]);
  console.log("Checking storage:", data);
  
  if (data.selectedText && data.autoTranslate === true) {
    console.log("Auto-translating text:", data.selectedText);
    

    document.getElementById("input").value = data.selectedText;
    
    
    await chrome.storage.local.set({ autoTranslate: false });
    
    // Start translation
    await translateText(data.selectedText);
  }
}

async function translateText(text) {
  if (!text) return;
  
  console.log("Starting translation:", text);
  showLoading(true);
  hideError();
  hideTranslation();
  
  try {
    const response = await fetch("http://localhost:8083/backend2-translator/rest/translator/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ text: text })
    });
    
    console.log("Response status:", response.status);
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log("Translation received:", data);
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    if (!data.translation) {
      throw new Error("No translation received");
    }
    
    const translationCard = document.getElementById("translationCard");
    translationCard.textContent = data.translation;
    translationCard.classList.remove("hidden");
    
    const actionButtons = document.getElementById("actionButtons");
    if (actionButtons) actionButtons.style.display = "flex";
    
  } catch (error) {
    console.error("Translation error:", error);
    showError(`Translation failed: ${error.message}`);
  } finally {
    showLoading(false);
  }
}


function showLoading(show) {
  const loading = document.getElementById("loading");
  const translateBtn = document.getElementById("translateBtn");
  
  if (show) {
    loading?.classList.remove("hidden");
    translateBtn.disabled = true;
    translateBtn.textContent = "Translating...";
  } else {
    loading?.classList.add("hidden");
    translateBtn.disabled = false;
    translateBtn.textContent = "Translate";
  }
}

function showError(message) {
  const errorContainer = document.getElementById("errorContainer");
  if (errorContainer) {
    errorContainer.textContent = message;
    errorContainer.classList.remove("hidden");
  }
}

function hideError() {
  const errorContainer = document.getElementById("errorContainer");
  if (errorContainer) errorContainer.classList.add("hidden");
}

function hideTranslation() {
  const translationCard = document.getElementById("translationCard");
  const actionButtons = document.getElementById("actionButtons");
  
  if (translationCard) translationCard.classList.add("hidden");
  if (actionButtons) actionButtons.style.display = "none";
}

function showTemporaryMessage(message) {
  const msg = document.createElement("div");
  msg.textContent = message;
  msg.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 10px 20px;
    border-radius: 5px;
    z-index: 1000;
  `;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 2000);
}
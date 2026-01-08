let lastSelection = "";
let selectionDebounce;

function handleSelection(selected) {
  if (!selected || selected === lastSelection) return;
  lastSelection = selected;

  
  clearTimeout(selectionDebounce);
  selectionDebounce = setTimeout(async () => {
    console.log("Selected text:", selected);

    await chrome.storage.local.set({
      selectedText: selected,
      autoTranslate: true
    });


    chrome.runtime.sendMessage({ type: "TEXT_SELECTED", text: selected });

  }, 200);
}

document.addEventListener("mouseup", () => {
  const selected = window.getSelection().toString().trim();
  handleSelection(selected);
});


document.addEventListener("dblclick", () => {
  const selected = window.getSelection().toString().trim();
  handleSelection(selected);
});

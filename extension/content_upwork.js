// This script runs automatically anytime you visit upwork.com

chrome.storage.local.get(['pendingProposal'], (result) => {
    if (!result.pendingProposal) return;
    
    let proposalHandled = false;
    console.log("Pitch Perfect: Active AI Proposal detected in Chrome Storage. Initializing Auto-Pilot...");

    const checkAndExecute = () => {
        if (proposalHandled) return;

        // PRIORITY 1: Look for the Cover Letter text box
        const textareas = document.querySelectorAll("textarea, [contenteditable='true']");
        let targetArea = null;
        
        for (let ta of textareas) {
            const attrs = (ta.getAttribute('aria-labelledby') || "") + " " + (ta.id || "") + " " + (ta.name || "") + " " + (ta.className || "");
            if (attrs.toLowerCase().includes("cover") || attrs.toLowerCase().includes("message")) {
                if (!ta.disabled && !ta.readOnly) {
                    targetArea = ta;
                    break;
                }
            }
        }
        if (!targetArea) {
            for (let ta of textareas) {
                if (!ta.disabled && !ta.readOnly) {
                    targetArea = ta;
                    break;
                }
            }
        }

        if (targetArea) {
            console.log("Pitch Perfect: Found Cover Letter Box. Injecting payload...");
            if (targetArea.tagName.toLowerCase() === 'textarea') {
                targetArea.value = result.pendingProposal;
            } else {
                targetArea.innerText = result.pendingProposal;
            }
            targetArea.dispatchEvent(new Event('input', { bubbles: true }));
            targetArea.dispatchEvent(new Event('change', { bubbles: true }));
            
            // Clean up
            chrome.storage.local.remove(['pendingProposal']);
            proposalHandled = true;
            
            // Success Toast
            const toast = document.createElement('div');
            toast.innerText = "✅ Pitch Perfect: Proposal Auto-Pasted!";
            toast.style = "position:fixed;bottom:30px;right:30px;background:#10b981;color:white;padding:20px;border-radius:12px;z-index:999999;font-family:sans-serif;font-weight:bold;box-shadow:0 10px 25px rgba(16,185,129,0.4);";
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 5000);
            return;
        }

        // PRIORITY 2: If we are on the Job Listing page, find and click "Apply now"
        // Upwork uses React which sometimes block raw .click() calls. We must simulate a real MouseEvent.
        const allButtons = document.querySelectorAll("button");
        const applyBtns = Array.from(allButtons).filter(btn => {
            return btn.id === "submit-proposal-button" || 
                   (btn.getAttribute("aria-label") || "").toLowerCase().includes("apply now") ||
                   btn.innerText.toLowerCase().includes("apply now");
        });

        for (let btn of applyBtns) {
            if (btn.offsetParent !== null && !btn.disabled && !btn.hasAttribute('data-pitch-perfect-clicked')) {
                console.log("Pitch Perfect: Visible 'Apply now' button found! Initiating Human-like Click...");
                btn.setAttribute('data-pitch-perfect-clicked', 'true');
                
                // Dispatch full sequence of React-trusted events
                ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(eventType => {
                    btn.dispatchEvent(new MouseEvent(eventType, {
                        view: window,
                        bubbles: true,
                        cancelable: true,
                        buttons: 1
                    }));
                });
                
                // Also trigger native just in case
                btn.click();
                break;
            }
        }
    };

    // Because Upwork uses React (pages load dynamically without refreshing Chrome),
    // we check the DOM every 1 second until the job is done!
    checkAndExecute();
    const intervalId = setInterval(() => {
        if (proposalHandled) {
            clearInterval(intervalId);
        } else {
            checkAndExecute();
        }
    }, 1000);
});

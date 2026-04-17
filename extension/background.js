chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'AUTO_SUBMIT_UPWORK') {
        const { jobUrl, proposalText } = message.payload;
        
        console.log("Saving proposal to secure isolated storage and opening UPWORK Job Link...");
        // Save the proposal text to Chrome's local storage
        chrome.storage.local.set({ pendingProposal: proposalText }, () => {
            // Open Upwork in a new native browser tab
            chrome.tabs.create({ url: jobUrl });
        });
    }
});

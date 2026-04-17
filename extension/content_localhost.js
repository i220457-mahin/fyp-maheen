// This script runs secretly inside http://localhost:5173 (Your Pitch Perfect UI)

window.addEventListener("message", (event) => {
    // Only accept messages from our own React window
    if (event.source !== window || !event.data) return;

    if (event.data.type === "AUTO_SUBMIT_UPWORK") {
        console.log("Pitch Perfect Extension: Received proposal directly from React Dashboard!");
        
        // Pass the message out of the React sandbox and into the Chrome Extension Background worker
        chrome.runtime.sendMessage({
            type: "AUTO_SUBMIT_UPWORK",
            payload: event.data.payload
        });
    }
});

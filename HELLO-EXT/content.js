// console.log("first email");

// function findComposeToolbar() {
//   const selectors = [".btc", ".aDh", '[role="toolbar"]', ".gU.Up"];
//   for (const selector of selectors) {
//     const toolbar = document.querySelector(selector);
//     if (toolbar) {
//       return toolbar;
//     }
//     return null;
//   }
// }

// function createAIButton() {
//   const button = document.createElement("div");
//   button.className = "T-I J-J5-Ji aoO v7 T-I-atl L3";
//   button.style.marginRight = "8px";
//   button.innerHTML = "AI Apply";
//   button.setAttribute("role", "button");
//   button.setAttribute("data", "Generate AI reply");
//   return button;
// }

// function injectButton() {
//   const existingButton = document.querySelector(".ai-reply-button");
//   if (existingButton) {
//     existingButton.remove();
//   }

//   const toolbar = findComposeToolbar();
//   if (!toolbar) {
//     console.log("toolbar not found");
//   }
//   console.log("toolbar found");
//   const button = createAIButton();

//   button.classList.add(".ai-reply-button");

//   toolbar.insertBefore(button, toolbar.firstChild);
// }

// const observer = new MutationObserver((mutations) => {
//   for (const mutation of mutations) {
//     const addedNodes = Array.from(mutation.addedNodes);
//     const hasComposedElements = addedNodes.some(
//       (node) =>
//         node.nodeType === Node.ELEMENT_NODE &&
//         (node.matches('.aDh,.btc,[role="dialog"]') ||
//           node.querySelector('.aDh,.btc,[role="dialog"]'))
//     );
//     if (hasComposedElements) {
//       console.log("detected");
//       setTimeout(injectButton, 500);
//     }
//   }
// });

// observer.observe(document.body, {
//   childList: true,
//   subtree: true,
// });

console.log("--- SCRIPT INITIALIZED ---");
console.log("Smart Reply Injector: Script running.");

// A flag to ensure the button is injected only once per composition/reply session.
let isButtonInjected = false;

// --------------------------------------------------------------------------
// Utility Functions
// --------------------------------------------------------------------------

/**
 * Finds the native blue 'Send' button to use as an anchor for injection.
 * This is the most reliable element on the bottom toolbar of the compose window.
 */
function findSendButton() {
    console.log("Func: findSendButton - Searching for native 'Send' button...");
    // Current best selector for the Send button (blue button at the bottom left)
    const selector = '.T-I.J-J5-Ji.aoO.v7.T-I-atl.L3[role="button"][tabindex="1"]';
    const sendButton = document.querySelector(selector);
    
    if (sendButton) {
        console.log("Func: findSendButton - SUCCESS. Button found.");
    } else {
        console.log(`Func: findSendButton - FAIL. Button not found with selector: ${selector}`);
    }
    return sendButton;
}


function createAIButton() {
    console.log("Func: createAIButton - Creating custom AI button element.");
    const button = document.createElement("div");
    
    // Use only a unique identifier class for custom CSS targeting
    button.className = "ai-reply-button-custom"; 
    
    // --- VISUAL STYLING (Kept for appearance) ---
    button.innerHTML = "✨ AI Reply";
    button.style.backgroundColor = '#1a73e8';
    button.style.color = 'white';
    button.style.fontWeight = '500';
    button.style.fontSize = '14px';
    button.style.borderRadius = '8px';
    button.style.cursor = 'pointer'; 
    button.style.marginRight = "8px"; 
    button.style.marginLeft = "4px"; 

    // --- CRITICAL ALIGNMENT & STABILITY FIXES ---
    
    // 1. Box Model Stability: Use border-box to ensure padding doesn't increase total width/height
    button.style.boxSizing = 'border-box';
    
    // 2. Explicit Dimensions: Fix the height to match the Send button's container/height
    button.style.height = '36px'; 
    
    // 3. Vertical Alignment: Use Flexbox within the button to center the text
    button.style.display = 'inline-flex'; 
    button.style.alignItems = 'center'; // Vertically center the text
    button.style.justifyContent = 'center'; // Horizontally center the text
    
    // 4. Padding/Width Control: Padding is still needed, but now combined with flex
    button.style.padding = '0 16px'; // Top/Bottom padding is zero, rely on height/line-height
    button.style.whiteSpace = 'nowrap';
    
    // 5. Z-Index: Ensure it stays on top during complex transitions
    button.style.zIndex = '10'; 
    
    // --- ATTRIBUTES ---
    button.setAttribute("role", "button");
    button.setAttribute("data-tooltip", "Generate AI reply"); 
    
    console.log("Func: createAIButton - Button element created with alignment fixes.");
    return button;
}

function getEmailContent() {
    console.log("Func: getEmailContent - Attempting to extract email content.");
    const selectors = [".h7", ".a3s.aiL", ".gmail_quote", '[role="presentation"]'];
    
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            const extractedContent = content.innerText.trim();
            console.log(`Func: getEmailContent - SUCCESS. Extracted content (length: ${extractedContent.length}) using selector: ${selector}`);
            return extractedContent;
        }
    }
    console.warn("Func: getEmailContent - FAIL. No email content found using known selectors.");
    return "No email content found."; 
}

// --------------------------------------------------------------------------
// Injection Logic with Retry Loop
// --------------------------------------------------------------------------

/**
 * Attempts to inject the button repeatedly until the Send button is found.
 * This is critical for reliable injection into dynamic interfaces.
 */
function injectButtonWithRetry(maxRetries = 20, delay = 200) {
    console.log("Func: injectButtonWithRetry - STARTING retry loop.");
    
    // Cleanup check
    const existingButton = document.querySelector(".ai-reply-button-custom");
    if (existingButton) {
        console.log("Func: injectButtonWithRetry - Cleaning up existing button.");
        existingButton.remove();
        isButtonInjected = false;
    }

    let retries = 0;
    const intervalId = setInterval(() => {
        const sendButton = findSendButton();

        if (sendButton) {
            clearInterval(intervalId); // Stop checking
            console.log(`Func: injectButtonWithRetry - SUCCESS. Found button on attempt ${retries + 1}.`);
            
            if (isButtonInjected) {
                console.warn("Func: injectButtonWithRetry - Button was already injected. Exiting.");
                return;
            }

            const button = createAIButton();
            const parentContainer = sendButton.parentElement;

            if (parentContainer) {
                console.log("Func: injectButtonWithRetry - Injecting button into parent container.");
                
                // Apply Flexbox to the parent for side-by-side alignment
                parentContainer.style.display = 'flex';
                parentContainer.style.alignItems = 'center';
                
                // Insert the AI button before the Send button
                parentContainer.insertBefore(button, sendButton);
                isButtonInjected = true;
                console.log("Func: injectButtonWithRetry - Injection complete. Attaching click handler.");
                
                // Attach event listener
                button.addEventListener("click", async () => {
                    console.log("Event: AI Reply button clicked.");
                    try {
                        // Visual feedback
                        button.innerHTML = "Generating...";
                        button.style.opacity = '0.7';

                        const emailContent = getEmailContent();
                        
                        // Check if content is valid before API call
                        if (emailContent === "No email content found.") {
                            throw new Error("Cannot proceed: No valid email content to summarize.");
                        }

                        console.log("API: Sending request to backend...");
                        
                        // API Call 
                        const response = await fetch("http://localhost:8080/api/email/generate", {
                            method: "post",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ emailContent: emailContent, tone: "professional" }),
                        });

                        if (!response.ok) {
                            console.error(`API: Request failed with status: ${response.status}`);
                            throw new Error(`API request failed with status: ${response.status}`);
                        }

                        const generatedReply = await response.text();
                        console.log(`API: SUCCESS. Received reply (length: ${generatedReply.length})`);
                        
                        const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

                        if (composeBox) {
                            composeBox.focus();
                            // Insert the text into the reply box
                            document.execCommand("insertText", false, generatedReply);
                            console.log("DOM: Generated reply inserted into the compose box.");
                        } else {
                            console.error("DOM: Could not find the compose text box for insertion.");
                        }
                    } catch (e) {
                        console.error("Event: AI Generation Failed:", e.message);
                    } finally {
                        // Restore button state
                        button.innerHTML = "✨ AI Reply";
                        button.style.opacity = '1';
                        console.log("Event: Button state restored.");
                    }
                });
            } else {
                console.error("Func: injectButtonWithRetry - FAILED to find parent container for injection.");
            }

        } else if (retries >= maxRetries) {
            clearInterval(intervalId);
            console.warn(`Func: injectButtonWithRetry - FAILED. Could not find Send button after max retries (${maxRetries}).`);
        }
        
        retries++;
        console.log(`Func: injectButtonWithRetry - Retry attempt ${retries}.`);
    }, delay); // Checks every 200ms
}

// --------------------------------------------------------------------------
// Mutation Observer Setup
// --------------------------------------------------------------------------

console.log("Observer: Setting up MutationObserver on document body.");

const observer = new MutationObserver((mutations) => {
    let composeDialogDetected = false;

    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        
        // Broad selector for the main dialog or compose window being added
        const hasComposeDialog = addedNodes.some(
            (node) =>
                node.nodeType === Node.ELEMENT_NODE &&
                // Broad selectors for Gmail dialogs/windows
                node.matches(".aDh, .btc, [role='dialog'], .aAU, .no, .nH") 
        );

        if (hasComposeDialog && !composeDialogDetected) {
            composeDialogDetected = true;
            console.log("Observer: Compose dialog related element detected.");
        }
    }
    
    // Trigger injection logic only once per detection cycle
    if (composeDialogDetected && !isButtonInjected) {
        console.log("Observer: Dialog confirmed. Starting retry injection loop.");
        injectButtonWithRetry(); 
    }
});

// Start observing the entire document body for additions/removals
observer.observe(document.body, {
    childList: true,
    subtree: true,
});
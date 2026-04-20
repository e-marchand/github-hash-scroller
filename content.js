// Function to generate a slug from heading text, matching GitHub's Markdown anchor algorithm
function generateSlug(text) {
    return text.toLowerCase()
        .trim()
        // Keep letters, numbers, spaces, hyphens, and underscores (support Unicode letters for accented characters)
        .replace(/[^\p{L}\p{N}\s\-_]/gu, '')
        // Replace spaces with hyphens
        .replace(/\s+/g, '-');
}

// Function to find the target heading in the DOM based on the hash
function getTargetHeading(hash) {
    if (!hash || hash.length <= 1) return null;
    const targetId = hash.substring(1);
    
    // First, check if GitHub actually provided an ID natively
    let el = document.getElementById(targetId) || document.getElementById('user-content-' + targetId);
    if (el) return el;

    // Fallback: search headings in markdown bodies by generating slugs
    const headings = document.querySelectorAll('.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4, .markdown-body h5, .markdown-body h6');
    for (const heading of headings) {
        if (generateSlug(heading.textContent) === targetId) {
            return heading;
        }
    }
    return null;
}

// Function to scroll to the element matching the hash
function scrollToHash(hash) {
    const heading = getTargetHeading(hash);
    if (heading) {
        console.log('[GitHub Hash Scroller] Found heading for hash', hash, heading);
        
        // Scroll the element into view, using 'center' to avoid being hidden behind sticky headers
        // and 'nearest' to avoid unwanted horizontal scrolling of the pane
        heading.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        
        // Add a temporary highlight effect so the user knows where we scrolled
        const originalBg = heading.style.backgroundColor;
        const originalTransition = heading.style.transition;
        
        heading.style.transition = 'background-color 0.5s ease';
        // GitHub's yellow highlight color
        heading.style.backgroundColor = 'rgba(255, 248, 197, 0.8)'; 
        
        setTimeout(() => {
            heading.style.backgroundColor = originalBg;
            setTimeout(() => {
                heading.style.transition = originalTransition;
            }, 500);
        }, 2000);
        
        return true;
    }
    return false;
}

// State to keep track of the last successfully processed URL to avoid infinite loops with the MutationObserver
let lastScrolledUrl = null;
let timeoutId = null;

// Function called to check the current URL and attempt a scroll
function checkUrlAndScroll() {
    const currentUrl = window.location.href;
    
    // If there is no hash in the URL, just update our state and stop
    if (!window.location.hash) {
        lastScrolledUrl = currentUrl;
        return;
    }
    
    // If the URL has changed (or it's the first run), try to scroll
    if (currentUrl !== lastScrolledUrl) {
        const success = scrollToHash(window.location.hash);
        if (success) {
            // Once successful, mark this exact URL as processed so we don't try to scroll again while the user is reading
            lastScrolledUrl = currentUrl;
        }
    }
}

// 1. Intercept clicks on local hash links (like the Table of Contents)
document.addEventListener('click', (e) => {
    // Only intercept if we click on a link
    const a = e.target.closest('a');
    if (!a) return;
    
    const href = a.getAttribute('href');
    if (href && href.startsWith('#')) {
        if (scrollToHash(href)) {
            // Update the lastScrolledUrl so the observer doesn't trigger again
            lastScrolledUrl = window.location.href.split('#')[0] + href;
        }
    } else if (a.href) {
        try {
            const url = new URL(a.href);
            // Handle absolute URLs that point to the exact same page but with a hash
            if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
                setTimeout(() => {
                    if (scrollToHash(url.hash)) {
                        lastScrolledUrl = window.location.href;
                    }
                }, 100);
            }
        } catch(err) {}
    }
});

// 2. Observe DOM changes for single-page application (SPA) navigations and dynamic pane loading
const observer = new MutationObserver((mutations) => {
    if (window.location.hash && window.location.href !== lastScrolledUrl) {
        // Debounce the check to avoid executing queries excessively during heavy DOM mutations
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(checkUrlAndScroll, 200);
    }
});

observer.observe(document.body, { childList: true, subtree: true });

// 3. Check on traditional browser navigation events
window.addEventListener('hashchange', () => {
    // Small delay to allow GitHub's SPA framework to update the DOM first
    setTimeout(checkUrlAndScroll, 100);
});
window.addEventListener('popstate', () => {
    setTimeout(checkUrlAndScroll, 100);
});

// Run once on initial script load
setTimeout(checkUrlAndScroll, 500);

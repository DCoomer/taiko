const { openBrowser, goto, title, closeBrowser } = require('taiko');

(async () => {
    try {
        await openBrowser();
        await goto('https://www.google.com');
        const pageTitle = await title();
        if (pageTitle.includes('Google')) {
            console.log('Title validated:', pageTitle);
        } else {
            console.error('Unexpected title:', pageTitle);
        }
    } catch (err) {
        console.error(err);
    } finally {
        await closeBrowser();
    }
})();
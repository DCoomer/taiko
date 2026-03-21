const chai = require("chai");
const expect = chai.expect;
const chaiAsPromised = require("chai-as-promised");
chai.use(chaiAsPromised);
const {
    openBrowser,
    click,
    closeBrowser,
    goto,
    text,
    button,
    write,
    textBox,
    into,
    setConfig,
} = require("taiko");
const {
    createHtml,
    removeFile,
    openBrowserArgs,
    resetConfig,
} = require("./test-util");

describe("AI Healing", () => {
    describe("Click with AI healing", () => {
        let filePath;
        before(async () => {
            const innerHtml = `
        <button onclick="displayText('Button clicked')">Sign In</button>
      `;
            filePath = createHtml(innerHtml, "AI Click");
            await openBrowser(openBrowserArgs);
            await goto(filePath);
            setConfig({
                waitForNavigation: false,
                retryTimeout: 10,
                retryInterval: 10,
                aiFallback: true,
                aiProvider: 'custom',
                aiCustomFunction: async (description) => {
                    if (description.includes('Login')) {
                        return ["button('Sign In')"];
                    }
                    return [];
                }
            });
        });

        after(async () => {
            resetConfig();
            await closeBrowser();
            removeFile(filePath);
        });

        it("should heal click selector using AI", async () => {
            await click("Login");  // Looks for "Login", AI suggests "Sign In"
            expect(await text("Button clicked").exists()).to.be.true;
        });
    });

    describe("Write with AI healing", () => {
        let filePath;
        before(async () => {
            const innerHtml = `
        <input type="text" id="username" placeholder="Enter username" />
        <script>
          function displayText(msg) {
            document.body.innerHTML += '<div>' + msg + '</div>';
          }
        </script>
      `;
            filePath = createHtml(innerHtml, "AI Write");
            await openBrowser(openBrowserArgs);
            await goto(filePath);
            setConfig({
                waitForNavigation: false,
                retryTimeout: 10,
                retryInterval: 10,
                aiFallback: true,
                aiProvider: 'custom',
                aiCustomFunction: async (description) => {
                    if (description.includes('User')) {
                        return ["textBox('Enter username')"];
                    }
                    return [];
                }
            });
        });

        after(async () => {
            resetConfig();
            await closeBrowser();
            removeFile(filePath);
        });

        it("should heal write selector using AI", async () => {
            await write("testuser", into("User"));  // Looks for "User", AI suggests "Enter username"
            const value = await textBox("Enter username").value();
            expect(value).to.equal("testuser");
        });
    });
});
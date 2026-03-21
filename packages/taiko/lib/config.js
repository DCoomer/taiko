const defaultConfig = {
  navigationTimeout: Number(process.env.TAIKO_NAVIGATION_TIMEOUT) || 30000, //Millisecond
  observeTime: 3000, //Millisecond
  retryInterval: 100, //Millisecond
  retryTimeout: Number(process.env.TAIKO_RETRY_TIMEOUT) || 10000, //Millisecond
  noOfElementToMatch: 20,
  observe: false,
  waitForNavigation: true,
  waitForEvents: [],
  ignoreSSLErrors: true,
  headful: false,
  local: process.env.LOCAL_PROTOCOL
    ? JSON.parse(process.env.LOCAL_PROTOCOL)
    : false,
  criConnectionRetries: process.env.TAIKO_CRI_CONNECTION_RETRIES || 50,
  firefox:
    process.env.TAIKO_BROWSER_PATH?.toLowerCase().includes("firefox") || false,
  highlightOnAction: process.env.TAIKO_BROWSER_PATH?.toLowerCase().includes(
    "firefox",
  )
    ? false
    : process.env.TAIKO_HIGHLIGHT_ON_ACTION
      ? process.env.TAIKO_HIGHLIGHT_ON_ACTION.toLowerCase() === "true"
      : true,
  blockAlignment: "nearest",
  inlineAlignment: "nearest",
  useHostName: false,
  secure: false,
  aiFallback: false, // Enable AI fallback for selector healing
  aiProvider: "openai", // AI provider: 'openai', 'anthropic', 'ollama', or 'custom'
  aiApiKey: process.env.TAIKO_AI_API_KEY || "", // API key for the provider
  aiModel: "gpt-4", // Model name (e.g., 'gpt-4', 'claude-3', 'llama2')
  aiBaseUrl: "", // Base URL for local models (e.g., Ollama)
  aiCustomFunction: null, // Custom async function for AI calls: (description, domSnapshot) => [selectors]
};
const setConfig = (options) => {
  for (const key in options) {
    if (Object.hasOwn(defaultConfig, key)) {
      if (key === 'aiCustomFunction') {
        // Allow null or function for aiCustomFunction
        if (options[key] !== null && typeof options[key] !== 'function') {
          throw new Error(
            `Invalid value for ${key}. Expected null or function, received ${typeof options[key]}`,
          );
        }
      } else if (typeof defaultConfig[key] !== typeof options[key]) {
        throw new Error(
          `Invalid value for ${key}. Expected ${typeof defaultConfig[
          key
          ]} received ${typeof options[key]}`,
        );
      }
      defaultConfig[key] = options[key];
    } else {
      throw new Error(
        `Invalid config ${key}. Allowed configs are ${Object.keys(defaultConfig).join(", ")}`,
      );
    }
  }

  // Additional validations for AI options
  if (options.aiProvider && options.aiProvider.toLowerCase() === 'custom') {
    if (!options.aiCustomFunction || typeof options.aiCustomFunction !== 'function') {
      throw new Error(
        'When aiProvider is set to "custom", aiCustomFunction must be provided and must be a function.',
      );
    }
  }
  if (options.aiCustomFunction && typeof options.aiCustomFunction !== 'function') {
    throw new Error('aiCustomFunction must be a function.');
  }
  if (options.aiProvider && !['openai', 'anthropic', 'ollama', 'custom'].includes(options.aiProvider.toLowerCase())) {
    throw new Error(
      `Invalid aiProvider "${options.aiProvider}". Allowed values are: openai, anthropic, ollama, custom.`,
    );
  }
};

const getConfig = (optionName) => {
  if (optionName) {
    if (Object.hasOwn(defaultConfig, optionName)) {
      return defaultConfig[optionName];
    }
    throw new Error(
      `Invalid config ${optionName}. Allowed configs are ${Object.keys(
        defaultConfig,
      ).join(", ")}`,
    );
  }
  return Object.assign({}, defaultConfig);
};

const setBrowserOptions = (options) => {
  options.port = options.port || 0;
  options.host = options.host || "127.0.0.1";
  options.headless =
    options.headless === undefined || options.headless === null
      ? true
      : options.headless;
  const observe = _determineValueFor("observe", options.observe);
  setConfig({
    observeTime: determineObserveDelay(observe, options.observeTime),
    observe: observe,
    ignoreSSLErrors: _determineValueFor(
      "ignoreSSLErrors",
      options.ignoreCertificateErrors,
    ),
    headful: !options.headless,
  });
  return options;
};

const setNavigationOptions = (options) => {
  options.waitForNavigation = determineWaitForNavigation(
    options.waitForNavigation,
  );
  options.waitForEvents = options.waitForEvents || defaultConfig.waitForEvents;
  options.navigationTimeout =
    options.navigationTimeout || defaultConfig.navigationTimeout;
  options.waitForStart = options.waitForStart || 100;
  return options;
};

const setClickOptions = (options, x, y) => {
  const _options = setNavigationOptions(options);
  _options.x = x;
  _options.y = y;
  _options.button = _options.button || "left";
  _options.clickCount = _options.clickCount || 1;
  _options.elementsToMatch = _options.elementsToMatch || 10;
  _options.modifiers = _options.modifiers || 0;
  return options;
};

const setScrollOptions = (options) => {
  options.blockAlignment =
    options.blockAlignment || defaultConfig.blockAlignment;
  options.inlineAlignment =
    options.inlineAlignment || defaultConfig.inlineAlignment;
  return options;
};

const determineObserveDelay = (shouldObserve, observeTime) => {
  if (shouldObserve) {
    return _determineValueFor("observeTime", observeTime);
  }
  return observeTime || 0;
};

const determineWaitForNavigation = (waitForNavigation) => {
  return _determineValueFor("waitForNavigation", waitForNavigation);
};

const determineRetryInterval = (retryInterval) => {
  return _determineValueFor("retryInterval", retryInterval);
};

const determineRetryTimeout = (retryTimeout) => {
  return _determineValueFor("retryTimeout", retryTimeout);
};

const _determineValueFor = (configName, providedValue) => {
  return _hasValue(providedValue) ? providedValue : defaultConfig[configName];
};

const _hasValue = (value) => {
  return !(value === undefined || value === null);
};

module.exports = {
  defaultConfig,
  setConfig,
  getConfig,
  determineWaitForNavigation,
  determineRetryInterval,
  determineRetryTimeout,
  setNavigationOptions,
  setClickOptions,
  setBrowserOptions,
  setScrollOptions,
};

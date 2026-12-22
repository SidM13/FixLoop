/*
 * GitHub Pages cannot host the /api/chat endpoint used by the exported site.
 * This small, deterministic responder keeps the customer-support chat useful
 * without exposing a private AI API key in the browser.
 */
(function installFixLoopChatApi() {
  "use strict";

  const originalFetch = window.fetch.bind(window);

  const estimates = {
    screen: {
      phone: [89, 349],
      tablet: [129, 449],
      laptop: [199, 699],
      watch: [249, 649],
      vision: [499, 999],
      display: [299, 1099],
      home: [199, 499],
      default: [89, 449]
    },
    battery: {
      phone: [69, 149],
      tablet: [99, 229],
      laptop: [129, 299],
      watch: [119, 199],
      vision: [199, 349],
      headphones: [59, 149],
      default: [69, 299]
    },
    chargingPort: {
      phone: [79, 189],
      tablet: [109, 249],
      laptop: [129, 349],
      default: [79, 349]
    },
    liquid: {
      phone: [79, 299],
      tablet: [99, 349],
      laptop: [129, 499],
      default: [79, 499]
    },
    keyboard: {
      laptop: [129, 399],
      default: [129, 399]
    },
    hinge: {
      laptop: [149, 449],
      default: [149, 449]
    },
    camera: {
      phone: [89, 249],
      tablet: [109, 299],
      laptop: [99, 249],
      default: [89, 299]
    },
    audio: {
      phone: [69, 189],
      tablet: [89, 229],
      laptop: [99, 299],
      watch: [129, 299],
      vision: [199, 499],
      home: [79, 299],
      headphones: [39, 149],
      default: [39, 299]
    }
  };

  const iphone17Estimates = {
    screen: {
      "iPhone 17": [349, 499],
      "iPhone Air": [399, 549],
      "iPhone 17 Pro": [399, 549],
      "iPhone 17 Pro Max": [449, 599]
    },
    battery: {
      "iPhone 17": [149, 199],
      "iPhone Air": [149, 199],
      "iPhone 17 Pro": [149, 219],
      "iPhone 17 Pro Max": [169, 229]
    }
  };

  // Current products listed on the Apple Store Canada. Keep the most specific
  // patterns first so (for example) "Pro Max" wins before the base model.
  const appleModels = [
    [/\biphone\s*duo\b/i, "iPhone Duo", "phone"],
    [/\biphone\s*18\s*pro\s*max\b/i, "iPhone 18 Pro Max", "phone"],
    [/\biphone\s*18\s*pro\b/i, "iPhone 18 Pro", "phone"],
    [/\biphone\s*air\b/i, "iPhone Air", "phone"],
    [/\biphone\s*17\s*pro\s*max\b/i, "iPhone 17 Pro Max", "phone"],
    [/\biphone\s*17\s*pro\b/i, "iPhone 17 Pro", "phone"],
    [/\biphone\s*17e\b/i, "iPhone 17e", "phone"],
    [/\biphone\s*17\b/i, "iPhone 17", "phone"],
    [/\biphone\s*16(?:e|\s*pro(?:\s*max)?|\s*plus)?\b/i, "iPhone 16", "phone"],
    [/\bmacbook\s*pro(?:\s*(?:14|16)[”\"]?)?(?:\s*proled)?\b/i, "MacBook Pro", "laptop"],
    [/\bmacbook\s*air(?:\s*(?:13|15)[”\"]?)?\b/i, "MacBook Air", "laptop"],
    [/\bmacbook\s*neo\b/i, "MacBook Neo", "laptop"],
    [/\bstudio\s*display\s*xdr\b/i, "Studio Display XDR", "display"],
    [/\bstudio\s*display\b/i, "Studio Display", "display"],
    [/\bmac\s*studio\b/i, "Mac Studio", "desktop"],
    [/\bmac\s*mini\b/i, "Mac mini", "desktop"],
    [/\bimac\b/i, "iMac", "display"],
    [/\bipad\s*pro\b/i, "iPad Pro", "tablet"],
    [/\bipad\s*air\b/i, "iPad Air", "tablet"],
    [/\bipad\s*mini\b/i, "iPad mini", "tablet"],
    [/\bipad\b/i, "iPad", "tablet"],
    [/\bapple\s*watch\s*ultra\s*4\b/i, "Apple Watch Ultra 4", "watch"],
    [/\bapple\s*watch\s*series\s*12\b/i, "Apple Watch Series 12", "watch"],
    [/\bapple\s*watch\s*se\s*3\b/i, "Apple Watch SE 3", "watch"],
    [/\bapple\s*watch\s*(?:nike|herm[eè]s)\b/i, "Apple Watch", "watch"],
    [/\bapple\s*vision\s*pro\b/i, "Apple Vision Pro", "vision"],
    [/\bairpods\s*max\s*2\b/i, "AirPods Max 2", "headphones"],
    [/\bairpods\s*pro\s*3\b/i, "AirPods Pro 3", "headphones"],
    [/\bairpods\s*5\b/i, "AirPods 5", "headphones"],
    [/\bapple\s*homeview\b/i, "Apple HomeView", "home"],
    [/\bapple\s*tv\s*4k\b/i, "Apple TV 4K", "home"],
    [/\bhomepod\s*mini\s*2\b/i, "HomePod mini 2", "home"],
    [/\bhomepod\b/i, "HomePod", "home"],
    [/\bairtag\b/i, "AirTag", "home"]
  ];

  function detectAppleModel(text) {
    const match = appleModels.find(([pattern]) => pattern.test(text));
    return match ? { label: match[1], device: match[2] } : null;
  }

  function detectDevice(text) {
    const appleModel = detectAppleModel(text);
    if (appleModel) return appleModel.device;
    if (/\b(ipad|tablet)\b/i.test(text)) return "tablet";
    if (/\b(macbook|laptop|notebook|chromebook|computer)\b/i.test(text)) return "laptop";
    if (/\b(headphones?|earbuds?|airpods?)\b/i.test(text)) return "headphones";
    if (/\b(iphone|phone|android|pixel|samsung|galaxy)\b/i.test(text)) return "phone";
    return "default";
  }

  function estimateReply(currentText, conversationText) {
    const appleModel = detectAppleModel(conversationText);
    const device = appleModel?.device || detectDevice(conversationText);
    const deviceLabel = appleModel?.label || (device === "default" ? "device" : device);
    const hasIssueInCurrentMessage = /\b(screen|crack|shatter|display|touch|charging|port|battery|swollen|drain|water|wet|liquid|spill|keyboard|hinge|camera|lens|speaker|microphone|sound|headphone|earbud|airpod)\b/i.test(currentText);
    const isModelOnlyFollowUp = Boolean(appleModel && !hasIssueInCurrentMessage && currentText.length < 60);
    const issueText = isModelOnlyFollowUp ? conversationText : currentText;
    let issue;
    let issueLabel;
    let safety = "";

    if (/\b(screen|crack(?:ed)?|shatter(?:ed)?|display|touch ?screen)\b/i.test(issueText)) {
      issue = "screen";
      issueLabel = "screen repair or display replacement";
      safety = " Back up the device if possible and avoid pressing on loose glass.";
    } else if (/\b(charging port|charge port|usb[ -]?c|lightning port|loose port)\b/i.test(issueText)) {
      issue = "chargingPort";
      issueLabel = "charging-port cleaning or replacement";
    } else if (/\b(battery|swollen|drain(?:ing)?|won't hold|wont hold)\b/i.test(issueText)) {
      issue = "battery";
      issueLabel = "battery replacement";
      safety = /\b(swollen|hot|leak|smell)\b/i.test(currentText)
        ? " Stop using or charging it and arrange service promptly."
        : "";
    } else if (/\b(water|wet|liquid|spill(?:ed)?)\b/i.test(issueText)) {
      issue = "liquid";
      issueLabel = "liquid-damage cleaning and diagnosis";
      safety = " Turn it off and do not charge it or put it in rice.";
    } else if (/\b(keyboard|key(?:s)? not working)\b/i.test(issueText)) {
      issue = "keyboard";
      issueLabel = "keyboard repair or replacement";
    } else if (/\b(hinge|lid won't close|lid wont close)\b/i.test(issueText)) {
      issue = "hinge";
      issueLabel = "hinge repair";
    } else if (/\b(camera|lens)\b/i.test(issueText)) {
      issue = "camera";
      issueLabel = "camera repair or module replacement";
    } else if (/\b(speaker|microphone|no sound|headphone|earbud|airpod)\b/i.test(issueText)) {
      issue = "audio";
      issueLabel = "audio-component repair";
    } else {
      return null;
    }

    let range = iphone17Estimates[issue]?.[appleModel?.label] || estimates[issue][device] || estimates[issue].default;
    if (appleModel?.label.startsWith("iPhone") && !iphone17Estimates[issue]?.[appleModel.label]) {
      if (issue === "screen") range = [349, 649];
      if (issue === "battery") range = [149, 249];
    }
    const article = /^[aeiou]/i.test(deviceLabel) ? "an" : "a";
    return `A typical ${issueLabel} for ${article} ${deviceLabel} is approximately CAD $${range[0]}–$${range[1]}. This is a preliminary range; the exact configuration, part quality, coverage, and hidden damage can change the final shop quote.${safety} Tell me the exact size or variant if applicable for a narrower estimate.`;
  }

  const replies = [
    {
      matches: /\b(what can you do|help|capabilit|who are you)\b/i,
      reply: "I can explain how FixLoop works, help you describe a broken phone, laptop, tablet, or headphones, share typical repair-price ranges, explain booking and warranties, and answer questions about GreenPoints. Tell me what device you have and what happened to it."
    },
    {
      matches: /\b(price|cost|quote|estimate|how much)\b/i,
      reply: "FixLoop gives you a free preliminary price range after you describe the device and problem (or upload a photo). The final quote comes from the repair shop after inspection because parts and damage vary. Tell me the device model and symptoms and I’ll help you narrow down the likely repair."
    },
    {
      matches: /\b(book|appointment|schedule|repair shop|nearby shop)\b/i,
      reply: "Start with FixLoop’s free diagnosis, review the illustrative repair options and sample shops; no booking is confirmed through the static prototype. You pay the shop directly after the repair is complete. The current pilot is in Vancouver, BC."
    },
    {
      matches: /\b(green ?points?|reward|points|sustainab|recycl)\b/i,
      reply: "GreenPoints reward repair-before-recycle choices. Complete eligible repairs through FixLoop to earn rewards while keeping devices out of landfill. The exact points for an offer are shown before you book."
    },
    {
      matches: /\b(warranty|guarantee)\b/i,
      reply: "Example warranty lengths are simulated; confirm all warranty terms directly with a repair shop."
    },
    {
      matches: /\b(photo|image|privacy|store|data)\b/i,
      reply: "The GitHub Pages prototype keeps the repair photo in this browser session for manual estimates. It does not submit it to the AI service or shops. Avoid including faces, addresses, serial numbers, or other sensitive information in the image."
    },
    {
      matches: /\b(screen|crack|shatter|display|touch)\b/i,
      reply: "A cracked or unresponsive screen usually needs a display assembly inspection or replacement. Tell me the make and model for a price estimate."
    },
    {
      matches: /\b(battery|charge|charging|power|turn on|won't start|wont start)\b/i,
      reply: "Power problems can come from the battery, charging port, cable, or internal power circuitry. Try a known-good cable and charger, inspect the port for loose debris without using metal tools, and stop using the device if it is hot, swollen, leaking, or smells unusual. What model is it, and what happens when you plug it in?"
    },
    {
      matches: /\b(water|wet|liquid|spill)\b/i,
      reply: "Turn the device off, disconnect power, and do not charge it or put it in rice. Liquid damage gets worse with power and time, so arrange a professional internal cleaning and inspection soon. Tell me the device and what liquid was spilled."
    },
    {
      matches: /\b(phone|iphone|android|pixel|samsung|laptop|macbook|computer|tablet|ipad|headphone)\b/i,
      reply: "I can help with that device. Tell me its make/model, what happened, what still works, and any error message you see. I’ll suggest the likely repair and the safest next step."
    },
    {
      matches: /\b(apple models?|which apple|apple devices?|supported apple)\b/i,
      reply: "I support the current Apple Canada lineup: iPhone Duo, iPhone 18 Pro, iPhone Air, iPhone 17/17e, iPhone 16; MacBook Neo, MacBook Air, MacBook Pro, iMac, Mac mini, Mac Studio, and Studio Displays; iPad Pro, iPad Air, iPad, and iPad mini; Apple Watch Series 12, Ultra 4, and SE 3; Apple Vision Pro; AirPods 5, Pro 3, and Max 2; plus Apple HomeView, Apple TV 4K, HomePod mini 2, HomePod, and AirTag. Tell me the model and problem for a preliminary repair estimate."
    },
    {
      matches: /\b(where|location|available|vancouver)\b/i,
      reply: "FixLoop is currently launching its pilot in Vancouver, British Columbia. Use the diagnosis flow to see participating nearby repair shops."
    },
    {
      matches: /\b(pay|payment|credit card)\b/i,
      reply: "The FixLoop diagnosis is free and needs no credit card. If you approve a repair, you pay the repair shop directly after the work is complete; FixLoop does not hold your payment."
    },
    {
      matches: /\b(hello|hi|hey|good morning|good afternoon)\b/i,
      reply: "Hi! What device needs help, and what happened to it? I can guide you through likely repairs, price ranges, booking, warranties, or GreenPoints."
    }
  ];

  function createReply(messages) {
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message && message.role === "user" && typeof message.content === "string");
    const text = lastUserMessage ? lastUserMessage.content.trim() : "";

    if (!text) {
      return "Tell me what you’d like help with—repairs, price ranges, booking, warranties, or GreenPoints.";
    }

    const conversationText = messages
      .filter((message) => message && message.role === "user" && typeof message.content === "string")
      .map((message) => message.content)
      .join(" ");
    const warning = window.FixLoopSafety.assessSafety(conversationText);
    if (warning.level !== "none") return window.FixLoopSafety.safetyToMarkdown(warning);
    const repairEstimate = estimateReply(text, conversationText);
    if (repairEstimate) return repairEstimate;

    const appleModel = detectAppleModel(conversationText);
    if (appleModel && !/\b(book|appointment|warranty|price|cost|quote|estimate|pay|payment|privacy|green ?points?|reward)\b/i.test(text)) {
      return `I recognize your ${appleModel.label}. Tell me what is damaged or not working—for example the screen, battery, charging port, keyboard, hinge, camera, speaker, or liquid damage—and I’ll give you a preliminary CAD repair range.`;
    }

    const match = replies.find((item) => item.matches.test(text));
    return match
      ? match.reply
      : "I can help with FixLoop repairs, price ranges, booking, warranties, and GreenPoints. For a repair question, tell me the device make/model, what happened, and what still works. For account or booking-specific help, contact FixLoop at hello@fixloop.app.";
  }

  function isChatRequest(input, init) {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    const method = (init && init.method) || (input instanceof Request && input.method) || "GET";
    return url.origin === window.location.origin && url.pathname === "/api/chat" && method.toUpperCase() === "POST";
  }

  window.fetch = async function fixLoopFetch(input, init) {
    try { if (!isChatRequest(input, init)) return originalFetch(input, init); } catch { return originalFetch(input, init); }

    try {
      const rawBody = init && init.body !== undefined
        ? init.body
        : input instanceof Request
          ? await input.clone().text()
          : "";
      if (typeof rawBody !== "string" || rawBody.length > 160000) throw new Error("Invalid messages");
      const body = JSON.parse(rawBody);
      if (!body || !Array.isArray(body.messages) || !body.messages.length || body.messages.length > 20 ||
          !body.messages.every(m => m && m.role === "user" && typeof m.content === "string" && m.content.trim().length > 0 && m.content.length <= 4000)) {
        throw new Error("Invalid messages");
      }

      return new Response(JSON.stringify({ reply: createReply(body.messages) }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    } catch (_error) {
      return new Response(JSON.stringify({ error: "Please enter a message and try again." }), {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
  };

  // Exposed only to make the deployed bundle easy to smoke-test.
  window.FixLoopChat = { createReply };
})();

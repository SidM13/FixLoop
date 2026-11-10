/*
 * GitHub Pages cannot host the /api/chat endpoint used by the exported site.
 * This small, deterministic responder keeps the customer-support chat useful
 * without exposing a private AI API key in the browser.
 */
(function installFixLoopChatApi() {
  "use strict";

  const originalFetch = window.fetch.bind(window);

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
      reply: "Start with FixLoop’s free diagnosis, review the suggested repair and nearby verified shops, then choose a shop and booking time. You pay the shop directly after the repair is complete. The current pilot is in Vancouver, BC."
    },
    {
      matches: /\b(green ?points?|reward|points|sustainab|recycl)\b/i,
      reply: "GreenPoints reward repair-before-recycle choices. Complete eligible repairs through FixLoop to earn rewards while keeping devices out of landfill. The exact points for an offer are shown before you book."
    },
    {
      matches: /\b(warranty|guarantee)\b/i,
      reply: "Every FixLoop partner shop offers a minimum 60-day warranty on parts and labour. Ask the shop about any repair-specific terms before approving the work."
    },
    {
      matches: /\b(photo|image|privacy|store|data)\b/i,
      reply: "A repair photo is used only for diagnosis. FixLoop says it is not stored on its servers or shared with a shop unless you choose to book. Avoid including faces, addresses, serial numbers, or other sensitive information in the image."
    },
    {
      matches: /\b(screen|crack|shatter|display|touch)\b/i,
      reply: "A cracked or unresponsive screen usually needs a display assembly inspection or replacement. Back up the device if you can, avoid pressing on damaged glass, and tell me the make/model plus whether the picture and touch controls still work."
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

    const match = replies.find((item) => item.matches.test(text));
    return match
      ? match.reply
      : "I can help with FixLoop repairs, price ranges, booking, warranties, and GreenPoints. For a repair question, tell me the device make/model, what happened, and what still works. For account or booking-specific help, contact FixLoop at hello@fixloop.app.";
  }

  function isChatRequest(input, init) {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    const method = (init && init.method) || (input instanceof Request && input.method) || "GET";
    return url.pathname === "/api/chat" && method.toUpperCase() === "POST";
  }

  window.fetch = async function fixLoopFetch(input, init) {
    if (!isChatRequest(input, init)) return originalFetch(input, init);

    try {
      const rawBody = init && init.body !== undefined
        ? init.body
        : input instanceof Request
          ? await input.clone().text()
          : "";
      const body = typeof rawBody === "string" ? JSON.parse(rawBody) : rawBody;
      if (!body || !Array.isArray(body.messages)) throw new Error("Invalid messages");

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

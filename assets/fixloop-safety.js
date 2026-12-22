/* Client-only hazard rules ported from Lovable December 22. */
(function () {
"use strict";
const ELECTRICAL = [
    "phone",
    "tablet",
    "laptop",
    "headphones",
    "appliance",
    "other"
];
const RULES = [
    {
        type: "battery_swelling",
        label: "Swollen or bulging battery",
        level: "danger",
        categories: ELECTRICAL,
        patterns: [
            /(swollen|swelling|swelled|bulging|bulged|bulge|puffy|puffed|bloated|ballooned|expanding|expanded)[^.]{0,40}(batter|back|case|cover|screen|phone|laptop|tablet|device)/i,
            /(batter\w*|back cover|back panel|case|trackpad|screen)[^.]{0,40}(swollen|swell|bulg|puff|bloat|balloon|lifting|popping (out|up|off)|pushed (out|up))/i
        ],
        precautions: [
            "Stop using and charging the device immediately.",
            "Do not press on, open, puncture or try to remove the battery yourself.",
            "Keep away from the device and nearby flammable materials; do not move a hot, smoking or damaged battery.",
            "Ask a qualified repair professional or local hazardous-waste service how to handle it safely."
        ]
    },
    {
        type: "burning_smell",
        label: "Burning smell or melting",
        level: "danger",
        emergency: true,
        patterns: [
            /burn(ing|t)?\s+(smell|odou?r|plastic)/i,
            /smell(s|ed|ing)?\s+(of|like)?\s*(something\s+)?(burn|smoke|melt|hot plastic)/i,
            /\bmelt(ing|ed|s)\b/i
        ],
        precautions: [
            "Stop using the item and unplug it from power if it is safe to do so.",
            "Do not charge it or switch it back on.",
            "Keep it away from flammable materials and do not leave it unattended."
        ]
    },
    {
        type: "smoke_sparks_fire",
        label: "Smoke, sparks or fire",
        level: "danger",
        emergency: true,
        patterns: [
            /\bsmok(e|es|ed|ing)\b/i,
            /\bspark(s|ed|ing)?\b/i,
            /\b(on fire|caught fire|catching fire|flames?|ignit\w+)\b/i
        ],
        precautions: [
            "Move away from the item. If it is safe, switch off power at the outlet or breaker.",
            "Do not touch, carry or pour water on a smoking or sparking electrical item.",
            "Do not use it again until a qualified professional has inspected it."
        ]
    },
    {
        type: "gas_smell",
        label: "Gas smell",
        level: "danger",
        emergency: true,
        categories: [
            "appliance",
            "other"
        ],
        patterns: [
            /gas\s+(smell|leak|odou?r)/i,
            /smell(s|ed|ing)?\s+(of|like)\s+gas/i
        ],
        precautions: [
            "Leave the area immediately and do not switch anything electrical on or off.",
            "Call your gas utility's emergency line or emergency services from outside."
        ]
    },
    {
        type: "exposed_wiring",
        label: "Exposed or damaged wiring",
        level: "danger",
        patterns: [
            /(exposed|bare|frayed|fraying|chewed|cut|split|torn)\s+(electrical\s+)?(wire|wires|wiring|cable|cables|cord|power cord|power cable|conductor)/i,
            /(wire|wires|wiring|cord|cable)s?\s+(is|are)?\s*(exposed|showing|sticking out|frayed|bare)/i
        ],
        precautions: [
            "Disconnect power only if you can do so safely without handling damaged wiring.",
            "Do not use it, tape over the wire, or attempt to rewire it yourself.",
            "Have a qualified technician or electrician repair it."
        ]
    },
    {
        type: "electric_shock",
        label: "Electric shock risk",
        level: "danger",
        emergency: true,
        categories: ELECTRICAL.concat("furniture"),
        patterns: [
            /\b(electric(al)?\s+)?shock(s|ed|ing)?\b/i,
            /\bzapp?(ed|ing|s)\b/i,
            /\belectrocut\w*/i,
            /\bshort[- ]circuit\w*/i,
            /trip(s|ped|ping)?\s+the\s+(breaker|fuse)/i,
            /tingl(e|es|ing)\s+when/i
        ],
        precautions: [
            "Stop using the item and unplug it only if you can do so without touching it while wet or damaged.",
            "Do not open it or test it again.",
            "If anyone received a shock and feels unwell, seek medical help immediately."
        ]
    },
    {
        type: "battery_leak",
        label: "Leaking or corroded battery",
        level: "danger",
        categories: ELECTRICAL,
        patterns: [
            /batter\w*[^.]{0,30}(leak|ooz|corrod|corrosion|fluid|acid)/i,
            /(leak|ooz)\w*[^.]{0,30}batter/i,
            /battery acid/i
        ],
        precautions: [
            "Stop using and charging the device.",
            "Do not touch the leaked material with bare skin; wash with water if you did.",
            "Keep it away from children and pets and take it to a qualified repair professional."
        ]
    },
    {
        type: "fire_damage",
        label: "Fire or burn damage",
        level: "danger",
        patterns: [
            /fire\s+damage/i,
            /\b(charred|scorched)\b/i,
            /(burn|scorch)\s*(mark|marks|spot|spots|hole)/i,
            /burn(t|ed)\s+(out|area|section|component|port|plug|socket)/i
        ],
        precautions: [
            "Do not plug in, charge or switch on an item with burn damage.",
            "Have a qualified professional assess whether it can be repaired safely."
        ]
    },
    {
        type: "overheating",
        label: "Overheating",
        level: "caution",
        categories: ELECTRICAL,
        patterns: [
            /overheat\w*/i,
            /too hot to (touch|hold|use)/i,
            /(extremely|very|really|super|burning|scalding)\s+hot/i,
            /gets?\s+(so\s+)?hot/i
        ],
        precautions: [
            "Switch the device off and disconnect power if safe. Do not handle a dangerously hot device.",
            "Do not charge it or cover it while it is hot.",
            "If you notice swelling, smoke or a burning smell, stop using it completely."
        ]
    },
    {
        type: "liquid_damage",
        label: "Liquid in an electrical item",
        level: "caution",
        categories: ELECTRICAL,
        patterns: [
            /\b(water|liquid|coffee|tea|juice|soda|beer|wine)\b[^.]{0,40}(damage|spill|inside|got in|into|on it|soaked|submerged|dropped)/i,
            /\b(spill|spilt|spilled|submerged|soaked|flooded|dropped (it )?in(to)?)\b/i,
            /water\s+damage/i,
            /\bleak(s|ing|ed)?\b/i
        ],
        precautions: [
            "Disconnect power only if it is safe to do so. Do not charge or power it on to test it.",
            "Do not use a hair dryer, oven or other heat to dry it.",
            "Mains-powered appliances that got wet must be checked by a professional before use."
        ]
    },
    {
        type: "structural",
        label: "Structural damage that could cause injury",
        level: "caution",
        categories: [
            "furniture",
            "appliance",
            "other"
        ],
        patterns: [
            /\bcollaps\w*/i,
            /\b(unstable|tipping|tips over|about to (fall|break|give way))\b/i,
            /(broken|cracked|snapped|split)\s+(leg|frame|support|slat|base|joint)/i,
            /sharp\s+(edge|edges|metal|glass|shard|shards|splinter|splinters)/i,
            /(broken|shattered|loose)\s+glass/i
        ],
        precautions: [
            "Stop using the item and do not put weight on it.",
            "Keep children and pets away, and cover or isolate sharp or broken parts.",
            "Ask a qualified repairer to assess it before it is used again."
        ]
    }
];
const HAZARD_LABELS = Object.fromEntries(RULES.map((r)=>[
        r.type,
        r.label
    ]));
const HAZARD_TYPES = RULES.map((r)=>r.type);
const NO_HAZARD = {
    level: "none",
    emergency: false,
    hazards: [],
    headline: "",
    message: "",
    precautions: []
};
const BATTERY_FIRE_MESSAGE = "Stop using and charging the device immediately. Do not attempt to open, puncture or repair the battery yourself. Contact a qualified repair professional. If the device is smoking, burning or presenting an immediate fire risk, move away and contact emergency services.";
function buildAssessment(types, category) {
    const unique = Array.from(new Set(types));
    const rules = RULES.filter((r)=>unique.includes(r.type));
    if (rules.length === 0) return NO_HAZARD;
    const level = rules.some((r)=>r.level === "danger") ? "danger" : "caution";
    const emergency = rules.some((r)=>r.emergency === true);
    const has = (t)=>unique.includes(t);
    let message;
    if (has("battery_swelling") || has("burning_smell") || has("smoke_sparks_fire") || has("battery_leak")) {
        message = BATTERY_FIRE_MESSAGE;
    } else if (has("gas_smell")) {
        message = "Leave the area now and do not operate the appliance or any switches. Call your gas utility's emergency line or emergency services from a safe place.";
    } else if (has("exposed_wiring") || has("electric_shock") || has("fire_damage")) {
        message = "Stop using this item and disconnect it from power if you can do so safely. Do not attempt to repair electrical damage yourself. Contact a qualified repair professional or electrician.";
    } else if (has("structural")) {
        message = category === "furniture" ? "Stop using this furniture — it could give way and cause an injury. Do not attempt a makeshift fix. Ask a qualified furniture repairer to assess it." : "Stop using this item — the damage could cause an injury. Ask a qualified repairer to assess it before it is used again.";
    } else if (has("liquid_damage")) {
        message = "Liquid and electricity are a dangerous mix. Disconnect power only if safe and do not charge it. Have a qualified repair professional inspect it before you use it again.";
    } else {
        message = "Overheating can be an early sign of a battery or electrical fault. Switch the device off, let it cool and have a qualified repair professional inspect it.";
    }
    const precautions = Array.from(new Set(rules.flatMap((r)=>r.precautions)));
    if (emergency) {
        precautions.push("If there is smoke, fire or an immediate risk to anyone, move away and call emergency services (911 in Canada and the US).");
    }
    return {
        level,
        emergency,
        hazards: rules.map((r)=>({
                type: r.type,
                label: r.label
            })),
        headline: level === "danger" ? "Potential Safety Hazard Detected" : "Safety Caution",
        message,
        precautions
    };
}
function assessSafety(text, category) {
    const t = text.trim();
    if (!t) return NO_HAZARD;
    const found = [];
    for (const rule of RULES){
        if (category && rule.level === "caution" && rule.categories && !rule.categories.includes(category)) continue;
        if (rule.patterns.some((p)=>p.test(t))) found.push(rule.type);
    }
    return buildAssessment(found, category);
}
function mergeHazards(a, extraTypes, category) {
    const valid = extraTypes.filter((t)=>t in HAZARD_LABELS);
    return buildAssessment([
        ...a.hazards.map((h)=>h.type),
        ...valid
    ], category);
}
function safetyChecklist(category) {
    if (category === "clothing") return [];
    if (category === "furniture") {
        return [
            {
                type: "structural",
                label: "It is unstable, could collapse, or has sharp broken parts"
            },
            {
                type: "exposed_wiring",
                label: "It has exposed or damaged electrical wiring"
            }
        ];
    }
    const list = [
        {
            type: "battery_swelling",
            label: "Swollen, bulging or leaking battery"
        },
        {
            type: "burning_smell",
            label: "Burning smell, smoke or sparks"
        },
        {
            type: "exposed_wiring",
            label: "Exposed wires or a damaged power cord"
        },
        {
            type: "electric_shock",
            label: "It gave someone an electric shock"
        }
    ];
    if (category === "appliance" || category === "other") {
        list.push({
            type: "structural",
            label: "Broken parts that could cut or fall"
        });
    }
    return list;
}
function safetyToMarkdown(s) {
    if (s.level === "none") return "";
    return [
        `**⚠️ ${s.headline}**`,
        "",
        s.message,
        "",
        ...s.precautions.map((p)=>`- ${p}`),
        "",
        "_This is an automated safety check, not a professional diagnosis. FixLoop will not give do-it-yourself repair steps for this issue._"
    ].join("\n");
}

window.FixLoopStaticPages = true;
window.FixLoopSafety = Object.freeze({assessSafety, buildAssessment, safetyChecklist, safetyToMarkdown});
})();

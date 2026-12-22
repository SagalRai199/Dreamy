// EDIT ME. Number with country code, digits only, e.g. '97798XXXXXXXX'. Empty = WhatsApp asks which chat.
export const PHONE = "";
export const HELLO = "heyyy Sagal I miss uuu";
export const LINES = {
    idle: [
        "whewww you're so cute hehe",
        "damn i might be missing u irl... mind texting me?",
        "you're making this place even prettier",
        "look what i found!!",
        "we make a pretty good team hehe",
        "come look at this flower!!",
    ],
    cat: ["look at that little kitty!!", "can we adopt this one?", "i think she likes u more than me"],
    pet: ["i think she likes u more than me", "can we adopt this one?", "that little purr is everything"],
    run: ["hey hey wait for meee", "you're going super fasttt", "save some adventure for me!"],
    discovery: ["look what i found!!", "come on, don't leave me behind", "a secret! just for us"],
    companion: ["you're my favourite explorer", "hold on, i'm right here", "say that again, hehe"],
    mission: ["we can do this together", "one little step at a time", "look at us, a proper adventure team"],
};
export const CATS = [
    // speed: how lively; follow: chance of tagging along
    {
        id: "mochi",
        name: "Mochi",
        color: "#fff3e2",
        spot: [6, -6],
        speed: 1,
        follow: 0.3,
        trait: "a cuddly softie",
        personality: "gentle",
    },
    {
        id: "peach",
        name: "Peach",
        color: "#f4a866",
        spot: [-13, -15],
        speed: 1.8,
        follow: 0.5,
        trait: "zoomy and nosy",
        personality: "playful",
    },
    {
        id: "luna",
        name: "Luna",
        color: "#8d86a8",
        spot: [-26, 14],
        speed: 0.6,
        follow: 0.1,
        trait: "a sleepy dreamer",
        personality: "calm",
    },
    {
        id: "mint",
        name: "Minty",
        color: "#b9d8c8",
        spot: [20, 8],
        speed: 1.2,
        follow: 0.2,
        trait: "shy but sweet",
        personality: "curious",
    },
    {
        id: "coco",
        name: "Coco",
        color: "#8a5a48",
        spot: [2, -32],
        speed: 1,
        follow: 0.6,
        trait: "your loyal shadow",
        personality: "brave",
    },
];

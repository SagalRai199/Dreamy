export const hill = (x, z) => 5 * Math.exp(-((x - 32) ** 2 + (z + 28) ** 2) / 110);
export const PLACES = [
    ["Kitty Meadow", 0, -8],
    ["Little Cottage", -30, -20],
    ["Dreamy Pond", 26, 16],
    ["Cloud Hill", 32, -28],
    ["Flower Garden", -24, 22],
    ["Starry Clearing", 2, 38],
    ["Blossom Village", -38, 4],
];
export const FLOWERS = Array.from({ length: 14 }, (_, i) => [
    -24 + Math.cos(i * 2.4) * (2 + i * 0.4),
    22 + Math.sin(i * 2.4) * (2 + i * 0.4),
]);
export const THINGS = [
    { id: "bench", label: "Sit on the bench", p: [32, -28], say: "the whole world from up here..." },
    { id: "pond", label: "Watch the pond", p: [21, 13], say: "the ducks say hi" },
    { id: "door", label: "Knock on the cottage", p: [-30, -17], say: "knock knock, anyone home?" },
    {
        id: "letter",
        label: "Open the hidden letter",
        p: [-46, -40],
        say: "you found it!! you are my favorite person to explore with",
    },
    { id: "star", label: "Catch the fallen star", p: [6, 45], say: "make a wish, hehe" },
];
export const NPCS = [
    { name: "Granny Willow", p: [-25, -15], hair: "#eeeaf6", shirt: "#a98bd8" },
    { name: "Pip", p: [-20, 18], hair: "#d98a4b", shirt: "#79c7a0" },
    { name: "Captain Duckie", p: [19, 19], hair: "#4b5d8a", shirt: "#ffcf5c" },
    { name: "Nova", p: [3, 33], hair: "#c3a6ff", shirt: "#6c63b5" },
];
export const CHAPTERS = [
    { id: "hello", name: "A Little Hello", reward: "Cottage access & Cat Journal" },
    { id: "ducklings", name: "The Missing Ducklings", reward: "Dreamy Pond & duck interaction" },
    { id: "forest", name: "The Whispering Forest", reward: "Secret Forest & new emote" },
    { id: "stars", name: "The Star Collector", reward: "Sky Island & special animation" },
    { id: "somewhere", name: "Our Little Somewhere", reward: "Free exploration & cosmetics" },
];
export const QUESTS = [
    {
        chapter: 0,
        npc: 0,
        title: "Make some furry friends",
        ask: "Welcome, dear! The kitties are shy. Could you pet 3 different cats?",
        kind: "cat",
        n: 3,
        reward: "Cottage access",
    },
    {
        chapter: 0,
        npc: 1,
        title: "A bouquet for Pip",
        ask: "The flowers just bloomed! Pick 6 of them for me?",
        kind: "flower",
        n: 6,
        reward: "Cat Journal",
    },
    {
        chapter: 1,
        npc: 2,
        title: "Lost ducklings",
        ask: "Three ducklings wandered off! Look for the little yellow ones.",
        kind: "duck",
        n: 3,
        items: [
            [34, 2],
            [8, 26],
            [38, 32],
        ],
        reward: "Dreamy Pond",
    },
    {
        chapter: 2,
        npc: 0,
        title: "A view to remember",
        ask: "Climb Cloud Hill and rest on the bench for a while.",
        kind: "bench",
        n: 1,
        reward: "Whispering Forest",
    },
    {
        chapter: 3,
        npc: 3,
        title: "Gather the stardust",
        ask: "My stars broke into 6 shards across the world. Bring them back!",
        kind: "star",
        n: 6,
        items: [
            [0, -30],
            [40, -6],
            [-42, 28],
            [-10, 44],
            [24, 38],
            [-14, -38],
        ],
        reward: "Sky Island",
    },
    {
        chapter: 4,
        npc: 3,
        title: "The secret letter",
        ask: "Someone hid a letter beyond the cottage, near the far edge. It is for you.",
        kind: "letter",
        n: 1,
        reward: "Ending cutscene",
    },
];

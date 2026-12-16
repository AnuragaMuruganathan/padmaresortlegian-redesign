export const SITE = {
  name: "Padma Resort Legian",
  url: "https://www.padmaresortlegian.com",
  book: "https://padmaresortlegian.reserve-online.net/",
  phone: "+62 361 752 111",
  whatsapp: "+62 811 3821 9512",
  email: "reservation.legian@padmahotels.com",
};
const at = (p: string) => `${SITE.url}/${p}`;

export const NAV = [
  ["rooms", "Rooms"], ["pools", "Pools"], ["spa", "Spa"], ["activities", "Activities"],
  ["dining", "Dining"], ["events", "Weddings & Events"], ["visit", "Visit"],
] as const;

/** area: floor area in sqm, the middle of a published range. door: corners of the doorway in the photograph. */
export const ROOMS = [
  { id: "deluxe", name: "Deluxe Room", size: "38", area: 38, door: [[0.574, 0.366], [0.738, 0.336], [0.738, 0.672], [0.574, 0.65]], img: "room-deluxe", beds: "King or twin beds", view: "Garden view", sleeps: "Up to 3 adults",
    text: "A private balcony over the art-filled gardens, and a bathroom with both a shower and a free-standing tub.", href: at("rooms/deluxe-room.php") },
  { id: "lagoon", name: "Deluxe Lagoon View", size: "38", area: 38, door: [[0.326, 0.342], [0.486, 0.362], [0.486, 0.64], [0.326, 0.655]], img: "room-lagoon", beds: "King or twin beds", view: "Pool view", sleeps: "Up to 3 adults",
    text: "Raised above the 104 m Lagoon Pool, with a seat on the balcony to watch it from.", href: at("rooms/deluxe-lagoon-view.php") },
  { id: "chalet", name: "Deluxe Chalet", size: "44–47", area: 45.5, door: [[0.062, 0.318], [0.298, 0.352], [0.298, 0.665], [0.062, 0.735]], img: "room-chalet", beds: "King or twin beds", view: "Garden view", sleeps: "Up to 3 adults",
    text: "Rich woods and a sofa to sink into, in two-storey clusters of Balinese chalets among the gardens.", href: at("rooms/deluxe-chalet.php") },
  { id: "family", name: "Family Room", size: "64–67", area: 65.5, door: [[0.234, 0.305], [0.326, 0.322], [0.326, 0.655], [0.234, 0.672]], img: "room-family", beds: "King bed and bunk beds", view: "Pool view", sleeps: "2 adults, 3 children",
    text: "Two bedrooms and two bathrooms, steps from the Family Pool and Wolly Kids Club.", href: at("rooms/family-room.php") },
  { id: "balcony", name: "Two-Bedroom Balcony Suite", size: "142", area: 142, door: [[0.58, 0.235], [0.906, 0.125], [0.906, 0.6], [0.58, 0.655]], img: "room-balcony", beds: "King beds", view: "Garden view", sleeps: "Up to 6 adults",
    text: "Fourth floor, with a separate living and dining room, a Grande Balcony and Club Lounge access.", href: at("rooms/2-br-balcony-suite.php") },
  { id: "suite", name: "Family Suite", size: "154", area: 154, door: [[0.123, 0.37], [0.187, 0.37], [0.187, 0.635], [0.123, 0.635]], img: "room-family-suite", beds: "King beds", view: "Garden view", sleeps: "Near the Main Pool",
    text: "A Deluxe Suite joined to a Garden Club Chalet, with a large balcony and Club Lounge access.", href: at("rooms/family-suite.php") },
];

export const POOLS = [
  { name: "Main Pool", img: "pool-main", alt: "The wide turquoise Main Pool ringed by palms and a white pool bar", hours: "7 am – 9 pm", fact: "Salt-chlorinated water",
    text: "The biggest pool in the resort, close to the beach, with its own shallow area for the smallest swimmers." },
  { name: "Lagoon Pool", img: "pool-lagoon", alt: "The Lagoon Pool winding under trees and a small bridge", hours: "7 am – 9 pm", fact: "104 m long, 1.45 m deep",
    text: "It meanders under connecting bridges, past a swim-up bar and a children’s pool 60 cm deep." },
  { name: "Family Pool", img: "pool-family", alt: "A mother and child under a water spout beside a blue slide", hours: "9 am – 6 pm", fact: "From 40 cm deep",
    text: "Slides and water spouts on two shallow levels, right by Wolly Kids Club." },
  { name: "Infinity Pool", img: "pool-infinity", alt: "The long blue Infinity Pool seen from above between palms", hours: "9 am – 8 pm", fact: "38.5 × 8.5 m, adults only",
    text: "Sun loungers, a swim-up bar and the beach in front of you, with Jimbaran in the distance." },
  { name: "SKAI Pool", img: "pool-skai", alt: "Two guests in the SKAI Pool beside the beach, bougainvillea in front", hours: "10.30 am – 11 pm", fact: "Open to non-staying guests",
    text: "An infinity pool overlooking the beach, with daybeds and the SKAI Bar & Grill menu." },
];

/** Hours on a 24-hour clock, as published by each outlet. */
export const DINING = [
  { name: "DONBIU", img: "dine-donbiu", alt: "Breakfast on the DONBIU terrace beside a Balinese stone gate", open: [[6.5, 10.5], [18, 21.5]], hours: "6.30 – 10.30 am, 6 – 9.30 pm",
    text: "Breakfast and themed buffet dinners, Balinese dishes first.", href: at("dining/donbiu.php") },
  { name: "The Deli", img: "dine-deli", alt: "The Deli counter with its blackboard menu", open: [[8, 23]], hours: "8 am – 11 pm",
    text: "Comfort food and sweet things, next to the lobby.", href: at("dining/the-deli.php") },
  { name: "Seruni", img: "dine-seruni", alt: "Guests at a table on the edge of the Main Pool", open: [[9, 21]], hours: "9 am – 9 pm",
    text: "The sunken bar of the Main Pool. Light meals and cocktails.", href: at("dining/seruni-sunken-pool-bar.php") },
  { name: "The Barong", img: "dine-barong", alt: "A family lunch at The Barong beside the Lagoon Pool", open: [[10, 21]], hours: "10 am – 9 pm",
    text: "Italian comfort food and tapas beside the Lagoon Pool.", href: at("dining/the-barong-pool-bar-cafe.php") },
  { name: "SKAI Bar & Grill", img: "dine-skai", alt: "Lunch in the glass-walled dining room at SKAI", open: [[10.5, 23]], hours: "10.30 am – 11 pm",
    text: "An Eastern Mediterranean grill overlooking Legian Beach.", href: "https://skaibarandgrill.com/" },
  { name: "TENKAI", img: "dine-tenkai", alt: "A chef working over flames at the TENKAI teppanyaki counter", open: [[12, 23]], hours: "12 – 11 pm",
    text: "Japanese Nikkei cooking: ceviches, robata anticuchos, teppanyaki.", href: at("dining/tenkai-japanese-nikkei-restaurant.php") },
];

export const ACTIVITIES = [
  { name: "Archery", when: "Teens and adults", img: "act-archery", alt: "Guests shooting arrows at targets on a wide lawn", href: at("activities/archery.php") },
  { name: "Wolly Kids Club", when: "Ages 4 to 12", img: "act-kids", alt: "The blue-walled kids club with a pool table and toys", href: at("facilities/wolly-kids-club-and-games-centre.php") },
  { name: "Mermaid Class", when: "Tue, Thu, Sat at 3 pm", img: "act-mermaid", alt: "A child in a mermaid tail sitting in a shell in the Lagoon Pool", href: at("activities/mermaid-class.php") },
  { name: "Guided Cycling", when: "6 am and 7.30 am", img: "act-cycling", alt: "Three cyclists riding past a banyan tree", href: at("wellness/cycling.php") },
  { name: "Junior Cooking Class", when: "Tue, Thu and Sun", img: "act-cooking", alt: "Children in chef hats cooking beside the pool", href: at("activities/junior-cooking-class.php") },
  { name: "Tennis", when: "9 am – 9 pm", img: "act-tennis", alt: "Two players on the resort tennis court", href: at("facilities/tennis-court.php") },
];

export const DISTANCES = [["Kuta", 2], ["Ngurah Rai Airport", 6], ["Denpasar", 12], ["Tanah Lot", 20], ["Ubud", 31]] as const;

export const FOOTER = [
  ["Special Offers", at("special-offers/special-offers.php")], ["Accolades", at("accolades.php")], ["Factsheet", at("download-factsheet.php")],
  ["FAQ", at("frequently-asked-questions.php")], ["Careers", at("career.php")], ["Policy", at("policy.php")],
  ["Instagram", "https://www.instagram.com/padmalegian/"], ["Facebook", "https://www.facebook.com/padmaresortlegian/"], ["YouTube", "https://www.youtube.com/PadmaHotels"],
];

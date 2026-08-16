/** Word banks used to generate the mock records. */
export const namePrefixes = [
  "Little Stars", "Bright Minds", "Happy Tots", "Bloom Kids", "Sunshine", "Rainbow Kids",
  "Tiny Treasures", "Playful Minds", "Little Explorers", "Wonder Years", "Cheerful Cubs",
  "Kids Castle", "Green Sprouts", "Merry Munchkins", "Star Kids", "Blossom Buds",
  "Junior Genius", "Tiny Steps", "Smart Sprouts", "Happy Feet", "Little Angels",
  "Curious Cubs", "Sunny Days", "Petal", "Doodle Bugs", "Bumble Bees", "Giggles",
  "Nest", "Bright Buds", "Tiny Trails", "Moon Kids", "Peppy Pals",
];

export const nameSuffixes = [
  "Daycare", "Playhouse", "Center", "Academy", "Preschool", "Kids", "Nursery", "Learning Hub",
];

export const firstNames = [
  "Priya", "Amit", "Neha", "Arjun", "Karan", "Sneha", "Vikram", "Ananya", "Rohit", "Meera",
  "Rahul", "Divya", "Sanjay", "Pooja", "Nikhil", "Kavya", "Aditya", "Ritu", "Manish", "Shreya",
  "Varun", "Ishita", "Gaurav", "Tanvi", "Harsh", "Nisha", "Deepak", "Aarti", "Suresh", "Preeti",
];

export const lastNames = [
  "Shah", "Gupta", "Das", "Roy", "Jain", "Mehta", "Patil", "Nair", "Verma", "Iyer",
  "Kapoor", "Reddy", "Singh", "Bose", "Rao", "Chopra", "Desai", "Menon", "Joshi", "Malhotra",
];

export const locations = [
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Hyderabad", state: "Telangana" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Ahmedabad", state: "Gujarat" },
  { city: "Kolkata", state: "West Bengal" },
  { city: "New Delhi", state: "Delhi" },
  { city: "Jaipur", state: "Rajasthan" },
  { city: "Indore", state: "Madhya Pradesh" },
  { city: "Kochi", state: "Kerala" },
  { city: "Lucknow", state: "Uttar Pradesh" },
];

export const streets = [
  "5th Cross, Koramangala", "MG Road", "Sector 12, Vashi", "Baner Road", "Jubilee Hills",
  "Anna Nagar", "Satellite Road", "Salt Lake Sector V", "Hauz Khas", "Malviya Nagar",
];

export const childFirstNames = [
  "Vihaan", "Anaya", "Reyansh", "Myra", "Aarav", "Kiara", "Vivaan", "Saanvi", "Advik", "Ira",
  "Kabir", "Aadhya", "Arnav", "Riya", "Ayaan", "Diya", "Ishaan", "Navya", "Rudra", "Anvi",
];

/** Billing cadences offered to both daycare plans and parent fees. */
export const billingCycles = [
  { id: "daily", label: "Daily", perMonth: 30, discount: 1 },
  { id: "weekly", label: "Weekly", perMonth: 4.33, discount: 1 },
  { id: "monthly", label: "Monthly", perMonth: 1, discount: 1 },
  { id: "quarterly", label: "Quarterly", perMonth: 1 / 3, discount: 0.95 },
  { id: "yearly", label: "Yearly", perMonth: 1 / 12, discount: 0.85 },
];

export const cycleLabels = billingCycles.map((cycle) => cycle.label);

export const logoIcons = ["building", "star", "sun", "heart", "home", "cake"];
export const logoTones = ["brand", "success", "warning", "info", "danger", "pink"];

export const plans = [
  { name: "Premium", price: 4999 },
  { name: "Basic", price: 1999 },
];

export const reviewers = [
  { id: "r-1", name: "Sneha Kapoor", short: "Sneha K.", initials: "SK", tone: "brand" },
  { id: "r-2", name: "Rohit Jain", short: "Rohit J.", initials: "RJ", tone: "info" },
  { id: "r-3", name: "Anjali Mehta", short: "Anjali M.", initials: "AM", tone: "success" },
  { id: "r-4", name: "Vikas Sharma", short: "Vikas S.", initials: "VS", tone: "warning" },
];

export const documentTypes = [
  "Registration Certificate",
  "GST Certificate",
  "Fire Safety Certificate",
  "Owner Identity Proof",
  "Trade License",
];

export const photoLabels = ["Play Area", "Classroom", "Building", "Outdoor Space"];

/** Deterministic PRNG so the dummy data is identical on every render. */
export function createRandom(seed) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (random, list) => list[Math.floor(random() * list.length)];

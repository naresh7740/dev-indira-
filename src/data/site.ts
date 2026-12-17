export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || encodeURIComponent(s);
const details = [
  "Choose a format for routine facility cleaning.",
  "Specify the fragrance and room spray size you prefer.",
  "Lift surface debris from carpets with a hand brush.",
  "Share the fitting type or a reference photo to help identify the correct part.",
  "Specify the screen shape and fragrance for washroom use.",
  "Confirm the sheet dimensions and wiping application.",
  "Choose a handle length and head type for your floors.",
  "Organise invoices and files on a shelf or archive rack.",
  "Confirm the spray size and intended surface.",
  "Tell us which surfaces your cleaning team maintains.",
  "Specify roll width and length for wrapping food.",
  "Confirm the bottle size before requesting a quote.",
  "Ask about available toilet cleaning variants.",
  "For scrubbing cookware and other suitable hard surfaces.",
  "Choose the product variant and pack size you need.",
  "Specify doorway dimensions and floor type.",
  "Reach fan blades with a long handled cleaning tool.",
  "Select a preferred fragrance for enclosed spaces.",
  "Request spoons, forks or a mix for meal service.",
  "Choose a glove size for routine cleaning tasks.",
  "Enquire about handle style and charging options.",
  "Confirm capacity and lid requirements for takeaway meals.",
  "Ask for the five litre fragrance pack for your premises.",
  "Specify length and intended food service use.",
  "Choose between countertop and wall mounting options.",
  "Confirm the floor cleaner variant and bottle size.",
  "Ask about fragrance options for shared rooms.",
  "Specify the item type and volume for an accurate quote.",
  "Keep tissues within reach at reception desks and meeting tables.",
  "Scrub suitable surfaces with firm bristles.",
  "Tell us the cap style, size and colour you require.",
  "Ask for pad dimensions and abrasiveness for kitchen cleaning.",
  "Choose paper weight and ream count for your printer.",
  "Specify ink colour and preferred point size.",
  "Select ink shades for smooth everyday writing.",
  "Ask for the lead grade needed for sketching or notes.",
  "For correcting pencil work on office and school stationery.",
  "Choose a single or double hole format.",
  "Select ruling, binding and page count.",
  "Choose columns and page count for daily records.",
  "Sort documents by project, date or department.",
  "Match the stapler to your binding capacity.",
  "Check compatibility with your stapler model.",
  "Choose a desktop or pocket model.",
  "Specify whiteboard or permanent ink.",
  "Mark key sections in documents and study notes.",
  "Specify roll width and adhesive application.",
  "Choose blade length for office cutting tasks.",
  "Share document size and closure preference.",
  "Bundle loose pages without punching holes.",
  "Specify the year, page layout and binding.",
  "Share available wall space and mounting needs.",
  "Match the cleaner to your floor finish.",
  "Choose a washroom cleaning pack size.",
  "Ask for a spray bottle or refill for glass surfaces.",
  "Specify a pump bottle or refill pack.",
  "Choose quantities for pantry sinks.",
  "Confirm fragrance and container size.",
  "Request a pack for routine laundry.",
  "Specify the surface and bristle firmness.",
  "Choose the handle length and sweeping area.",
  "Ask for a mop head or a complete mop.",
  "Match the bin size to desk or common area use.",
  "Share bin dimensions to find a liner size.",
  "Choose cloth sizes and colours for different zones.",
  "Specify sheet or roll format.",
  "Ask for a soft sponge or a scouring combination.",
  "Select a fragrance for common areas.",
  "Choose capacity for utility and cleaning tasks.",
  "Specify blade width for wet floors.",
  "Share glove size and preferred material.",
  "Ask about short or long handles for sweeping.",
  "Choose serving capacity for tea or coffee.",
  "Specify diameter for snacks or full meals.",
  "Choose a portion size for food service.",
  "Specify spoon length for meals or desserts.",
  "Order by meal count for events.",
  "Choose fold, sheet size and ply.",
  "Share roll length for kitchen wrapping.",
  "Specify capacity and lid requirements.",
  "Choose dimensions and handle style.",
  "Specify straw length for your beverage cups.",
  "Select a tray size for plated meals.",
  "Ask for plate diameter and shape.",
  "Choose the number of compartments for takeaway orders.",
  "Confirm glove material and hand size.",
  "Specify roll count and sheet preference for the pantry.",
];
const categories = ["Stationery", "Housekeeping", "Disposables"];
const products =
  "A4 Printing Paper|Ball Pens|Gel Pens|Pencils|Erasers|Sharpeners|Notebooks|Registers|Files and Folders|Staplers|Stapler Pins|Calculators|Markers|Highlighters|Adhesive Tapes|Scissors|Envelopes|Paper Clips|Office Diaries|Whiteboards|Floor Cleaner|Toilet Cleaner|Glass Cleaner|Hand Wash|Dish Wash Liquid|Phenyl|Detergent Powder|Cleaning Brushes|Brooms|Floor Mops|Dustbins|Garbage Bags|Microfiber Cloths|Tissue Paper|Cleaning Sponges|Air Fresheners|Buckets|Wipers|Cleaning Gloves|Dustpans|Paper Cups|Paper Plates|Paper Bowls|Wooden Spoons|Wooden Forks|Paper Napkins|Aluminium Foil|Food Containers|Paper Bags|Paper Straws|Disposable Food Trays|Areca Leaf Plates|Bagasse Containers|Disposable Gloves|Kitchen Tissue Rolls"
    .split("|")
    .map((name, i) => ({
      id: slug(name),
      name,
      category: categories[Math.floor(i / 20)],
      code: "DIE-" + (101 + i),
      image: "/p" + i + ".webp",
      description: name + " — " + details[i + 32],
      brand: "",
      size: i === 0 ? "A4" : "",
      packaging: "",
      moq: 1,
      price: "",
      stock: "Ask",
      featured: [0, 1, 20, 40].includes(i),
    }));

const names =
  "Diversey Taski|British Room Spray|Carpet Brush|Gas Button|Taski Urinal Screen|Wipen Clean|Floor Mop|NJS Box File|Dettol Disinfectant Spray|Multi Surface Cleaner|Aluminium Foil Roll|Dettol Antiseptic Liquid|Harpic|Steel Scrubber|Savlon|Floor Mat|Fan Cleaning Brush|AER Pocket|Wooden Cutlery|Household Gloves|Mosquito Bat|Paper Containers|British Fragrance 5 L|Wooden Sticks|Soap Dispenser|Lizol|Ambi Pur Air Freshener|Dettol|Tissue Box|Hard Brush|Cap|Scrub Pad".split(
    "|",
  );
const fileNumbers = [
  8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28,
  30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 41, 42,
];
export const photoProducts = names.map((name, i) => {
  const num = fileNumbers[i];
  const category = num === 15 ? 0 : [18, 27, 31, 33, 39].includes(num) ? 2 : 1;
  return {
    ...products[category * 20],
    id: slug(name),
    name,
    code: "DIE-P" + num,
    image: [
      10, 14, 17, 18, 21, 23, 24, 27, 28, 30, 31, 33, 34, 39, 40, 41, 42,
    ].includes(num)
      ? "/item" + num + ".webp"
      : "/review.svg",
    category: categories[category],
    size: "",
    description: name + " — " + details[i],
    featured: [10, 27, 31, 34].includes(num),
  };
});
export const initial = {
  photoVersion: 2,
  categories,
  products: [...photoProducts, ...products],
  sample: true,
  company: {
    name: "DEV INDRA ENTERPRISES",
    person: "Devi Lal",
    mobile: "+91 99620 97150",
    office: "044-42874887",
    whatsapp: "+91 99620 97150",
    email: "devindraenterprises@gmail.com",
    address:
      "55/24, Krishnappa Tank Street, Sowcarpet, Chennai – 600001, Tamil Nadu, India",
    about:
      "Workplace supplies for desks, facilities and food service, from Sowcarpet, Chennai.",
  },
  banners: [
    {
      heading: "Everything Your",
      accent: "Business Needs",
      description:
        "Stationery, housekeeping and disposable supplies for offices, schools and hospitality teams in Chennai.",
    },
    {
      heading: "Professional",
      accent: "Housekeeping Essentials",
      description:
        "Equip your cleaning team with brushes, mops, gloves and everyday hygiene supplies.",
    },
    {
      heading: "Stationery &",
      accent: "Disposable Solutions",
      description:
        "Restock desks and pantries together, from paper and pens to cups and takeaway containers.",
    },
  ].map((b, i) => ({ ...b, image: "/banner" + i + ".webp" })),
};
export type Site = typeof initial;
export type Product = Site["products"][number];
export type Inquiry = {
  id: string;
  details: string;
  date: string;
  closed: boolean;
};

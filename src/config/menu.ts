/** The board on the truck, line for line. Prices are in cents. Change a price here and nowhere else. */
export type Item = { name: string; cents: number };
export type Section = { id: string; title: string; /** What everything in the section comes with. */ note?: string; items: Item[] };

const at = (cents: number, ...names: string[]): Item[] => names.map(name => ({ name, cents }));

export const menu: Section[] = [
  {
    id: 'platters', title: 'Rice platters',
    note: 'All served with brown or yellow rice, french fries, fried eggplant, lettuce and tomatoes.',
    items: [
      ...at(1300, 'Lamb platter', 'Beef platter', 'Falafel platter', 'Chicken shawarma platter', 'Beef shawarma platter', 'Kofta platter', 'Chicken rice platter'),
      ...at(1400, 'Mix platter'),
    ],
  },
  {
    id: 'sandwiches', title: 'Sandwiches',
    note: 'All served with french fries, fried eggplant, lettuce and tomatoes.',
    items: [
      ...at(1100, 'Chicken', 'Lamb', 'Beef'), ...at(1250, 'Mix'),
      ...at(1100, 'Chicken shawarma', 'Beef shawarma', 'Kofta', 'Philly cheese steak'), ...at(700, 'Falafel'),
    ],
  },
  {
    id: 'salads', title: 'Create your own salad', note: 'On mixed greens.',
    items: at(1300, 'Lamb salad platter', 'Beef salad platter', 'Chicken salad platter', 'Falafel salad platter'),
  },
  {
    id: 'grill', title: 'Grill and sides', // the board gives these no heading
    items: [
      ...at(1100, 'Halal beef burger'), ...at(600, 'Chicken shish kebab stick', 'Beef shish kebab stick'),
      ...at(300, 'Hot dog'), ...at(350, 'Hot sausage'), ...at(250, 'French fries'), ...at(200, 'Side of falafel, 3 pieces'),
    ],
  },
  { id: 'drinks', title: 'Drinks', items: [...at(150, 'Soda or water'), ...at(250, 'Snapple')] },
];

export const money = (cents: number) => `$${cents % 100 ? (cents / 100).toFixed(2) : cents / 100}`;

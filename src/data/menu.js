// The full menu. Change a name, price or description here and the site updates.
// Prices are text, so two sizes can be written like '$5.50 / $6.00'.
//
// For online ordering, an item can also have:
//   options: names from src/data/options.js, in the order customers see them
//   iced: true   puts "Iced" in front of the name on orders
// After changing this file, run "npm run menu:sql" and run the new
// supabase/02_menu.sql in Supabase, so the server charges the same prices.

export const MENU = [
  {
    tab: 'Breakfast',
    note: 'Add bacon $4.00 or turkey bacon $4.50.',
    groups: [
      {
        name: 'Breakfast',
        items: [
          { name: 'Ham & Cheese Croissant', price: '$7.50', info: 'Flaky butter croissant, smoked ham and aged Gruyère, gently melted.' },
          { name: 'Smoked Bacon, Egg & Cheese Croissant', price: '$8.50' },
          { name: 'Catta Breakfast Plate', price: '$13.00', info: 'Two eggs, crispy potatoes, toasted sourdough, dressed greens, roasted cherry tomatoes, olive oil.', options: ['bacon'] },
          { name: 'Avocado Tartine', price: '$14.00', info: 'Smashed avocado, slow-roasted cherry tomatoes, goat cheese, two eggs, cucumber ribbons, microgreens, lemon.' },
          { name: 'Challah French Toast', price: '$14.00', info: 'Sweet with fresh fruit and maple syrup, or savory with two eggs, shaved Parmigiano Reggiano and ham.', options: ['toast'] },
          { name: 'Brie & Walnut Toast', price: '$13.00', info: 'Toasted artisan bread, crème brie, walnuts, honey, fresh thyme, balsamic drizzle, dressed greens.' },
          { name: 'Quiche of the Day', price: '$10.00', info: 'Served with dressed greens.' },
        ],
      },
      {
        name: 'Bowls',
        items: [
          { name: 'Greek Yogurt, Granola & Berries', price: '$9.75' },
          { name: 'Açaí Bowl', price: '$13.00', info: 'Banana, blueberry, strawberry, granola. Add peanut butter or Nutella, $2.00.', options: ['spread'] },
          { name: 'Seasonal Fruit Salad Bowl', price: '$12.00' },
        ],
      },
    ],
  },
  {
    tab: 'Baked goods',
    note: 'All items are made in-house daily.',
    groups: [
      {
        name: 'Daily baked goods',
        items: [
          { name: 'Croissant', price: '$4.50' },
          { name: 'Chocolate Croissant', price: '$5.25' },
          { name: 'Almond Croissant', price: '$6.25' },
          { name: 'Chocolate Pistachio Croissant', price: '$7.25' },
          { name: 'Cheese Danish', price: '$5.25' },
          { name: 'Apple Turnover', price: '$5.25' },
          { name: 'French Apple Tart, slice', price: '$6.25' },
          { name: 'Lemon Blueberry Scone', price: '$5.50' },
        ],
      },
      {
        name: 'Bars & small bites',
        items: [
          { name: 'Hazelnut Biscotti, 3 pcs', price: '$5.00' },
          { name: 'Chocolate Walnut Biscotti, 3 pcs', price: '$5.50' },
          { name: 'Palmiers, 3 pcs', price: '$4.50' },
          { name: 'Apricot Bar, 2 pcs', price: '$4.75' },
          { name: 'Raspberry Bar, 2 pcs', price: '$4.75' },
        ],
      },
      {
        name: 'Focaccia',
        items: [
          { name: 'Slow-Roasted Tomato', price: '$5.50' },
          { name: 'Tomato & Melted Cheese', price: '$6.75' },
          { name: 'Rosemary & Sea Salt', price: '$5.00' },
        ],
      },
    ],
  },
  {
    tab: 'Lunch',
    note: 'Add chicken to any salad, $6.00.',
    groups: [
      {
        name: 'Sandwiches',
        items: [
          { name: 'Roasted Chicken', price: '$13.50', info: 'Herb-roasted chicken, arugula, slow-roasted tomatoes, lemon aioli.' },
          { name: 'Tuna & Dill Salad', price: '$12.50', info: 'House tuna salad, fresh dill, capers, lemon, crisp greens.' },
          { name: 'Smoked Salmon & Whipped Mascarpone', price: '$16.00', info: 'Caper sauce, lemon zest, fresh herbs.' },
          { name: 'Mortadella & Pistachio Pesto', price: '$14.50', info: 'Italian mortadella, pistachio pesto, stracciatella, olive oil.' },
          { name: 'Roasted Vegetable & Cannellini Cream', price: '$13.00', info: 'Zucchini, peppers, eggplant, cannellini cream, fresh herbs, olive oil.' },
        ],
      },
      {
        name: 'Salads',
        items: [
          { name: 'Fennel & Pear', price: '$15.00', info: 'Shaved fennel, fresh pear, toasted walnuts, orange, citrus vinaigrette, parmesan.', options: ['chicken'] },
          { name: 'Caesar', price: '$14.00', info: 'Romaine, light Caesar dressing, Parmigiano Reggiano, crispy panko gremolata.', options: ['chicken'] },
          { name: 'Fig & Arugula', price: '$17.00', info: 'Ripe figs, toasted walnuts, creamy goat cheese, honey vinaigrette.', options: ['chicken'] },
          { name: 'Burrata & Prosciutto', price: '$18.00', info: 'Creamy burrata, thin prosciutto, arugula, slow-roasted cherry tomatoes, olive oil, sea salt.', options: ['chicken'] },
          { name: 'Cobb', price: '$15.00', info: 'Tomatoes, crispy bacon, hard-boiled egg, avocado, red wine vinaigrette.', options: ['chicken'] },
        ],
      },
      {
        name: 'Soup',
        items: [
          { name: 'Soup of the Day', price: '$10.00', info: 'Ask for today’s selection.' },
        ],
      },
    ],
  },
  {
    tab: 'Coffee & tea',
    note: 'Oat, soy or almond milk +$1.00. Syrups +$1.00 to $2.00. Extra shot +$1.75.',
    groups: [
      {
        name: 'Specialty drinks',
        items: [
          { name: 'Hawaiian Latte', price: '$6.25', info: 'Honolulu macadamia syrup, espresso, milk, cinnamon.', options: ['milk', 'shot'] },
          { name: 'Coconut Cloud Espresso', price: '$6.25', info: 'Coconut water and espresso over ice.' },
          { name: 'Pistachio Matcha Latte', price: '$6.25', info: 'Matcha, cold foam, pistachio.', options: ['milk'] },
          { name: 'Strawberry Matcha Latte', price: '$6.25', info: 'Matcha, cold foam, homemade strawberry purée.', options: ['milk'] },
        ],
      },
      {
        name: 'Hot, 12 oz / 16 oz',
        items: [
          { name: 'Latte', price: '$5.50 / $6.00', options: ['milk', 'syrup', 'shot'] },
          { name: 'Mocha Latte', price: '$5.50 / $6.00', options: ['milk', 'syrup', 'shot'] },
          { name: 'Cappuccino', price: '$5.25 / $5.75', options: ['milk', 'syrup', 'shot'] },
          { name: 'Americano', price: '$4.25 / $4.50', options: ['syrup', 'shot'] },
          { name: 'Regular or Decaf Coffee', price: '$3.50 / $4.00', options: ['decaf', 'milk', 'syrup'] },
          { name: 'Hot Chocolate', price: '$3.75 / $4.00', options: ['milk'] },
          { name: 'Chai Latte', price: '$5.50 / $6.00', options: ['milk', 'shot'] },
        ],
      },
      {
        name: 'Espresso',
        items: [
          { name: 'Single', price: '$3.25' },
          { name: 'Double', price: '$3.95' },
          { name: 'Cortadito', price: '$4.25' },
        ],
      },
      {
        name: 'Tea, 12 oz',
        items: [
          { name: 'Organic Rishi Tea', price: '$4.50', info: 'Peppermint, turmeric ginger, English breakfast, jade cloud green, chamomile, Earl Grey.', options: ['tea'] },
          { name: 'Golden Milk Turmeric Masala', price: '$4.75' },
        ],
      },
    ],
  },
  {
    tab: 'Cold drinks',
    note: 'Oat, soy or almond milk +$1.00. Syrups +$1.00 to $2.00.',
    groups: [
      {
        name: 'Iced coffee',
        items: [
          { name: 'Freddo Cappuccino', price: '$6.00', options: ['milk', 'syrup', 'shot'] },
          { name: 'Cold Brew', price: '$4.75', options: ['milk', 'syrup'] },
          { name: 'Cappuccino', price: '$5.50', options: ['milk', 'syrup', 'shot'], iced: true },
          { name: 'Chai Latte', price: '$6.00', options: ['milk', 'shot'], iced: true },
          { name: 'Regular or Decaf Coffee', price: '$4.50', options: ['decaf', 'milk', 'syrup'], iced: true },
          { name: 'Mocha Latte', price: '$5.75', options: ['milk', 'syrup', 'shot'], iced: true },
          { name: 'Latte', price: '$5.50', options: ['milk', 'syrup', 'shot'], iced: true },
        ],
      },
      {
        name: 'House drinks, 16 oz',
        items: [
          { name: 'Coconut Lemonade', price: '$6.00', info: 'Fresh coconut, lime, cane sugar.' },
          { name: 'Hibiscus (Flor de Jamaica)', price: '$6.00', info: 'Homemade with hibiscus, lime and clove.' },
          { name: 'Fresh-Squeezed Orange Juice', price: '$6.00' },
          { name: 'Iced Tea', price: '$5.00', info: 'Unsweetened.' },
        ],
      },
      {
        name: 'Bottles',
        items: [
          { name: 'Mango Nectar', price: '$6.00' },
          { name: 'White Peach Nectar', price: '$5.50' },
          { name: 'Strawberry Nectar', price: '$5.50' },
          { name: 'Apple Juice', price: '$5.25' },
          { name: 'San Pellegrino, small / large', price: '$3.00 / $4.50' },
          { name: 'Acqua Panna, small / large', price: '$3.00 / $4.50' },
          { name: 'Saratoga, small / large', price: '$3.00 / $4.00' },
          { name: 'Soda', price: '$3.00' },
        ],
      },
    ],
  },
  {
    tab: 'Desserts',
    note: 'The selection changes daily.',
    groups: [
      {
        name: 'Desserts',
        items: [
          { name: 'Berries Napoleon', price: '$7.00' },
          { name: 'Crème Brûlée', price: '$7.00' },
          { name: 'Passion Fruit Panna Cotta', price: '$6.75' },
          { name: 'Profiteroles, 3 pcs', price: '$7.00' },
          { name: 'Bread Pudding', price: '$6.50' },
          { name: 'Lemon Cheesecake', price: '$6.75' },
          { name: 'Passion Fruit, Berry or Chocolate Cheesecake', price: '$7.25', options: ['cheesecake'] },
          { name: 'Tiramisu', price: '$7.00' },
          { name: 'Tres Leches', price: '$6.50' },
          { name: 'Flan', price: '$6.50' },
          { name: 'Choco Flan', price: '$6.50' },
        ],
      },
      {
        name: 'Cakes, by the slice',
        items: [
          { name: 'Carrot Cake', price: '$6.50' },
          { name: 'Red Velvet', price: '$6.50' },
          { name: 'Three Chocolate Cake', price: '$7.00' },
          { name: 'Chocolate Almond Flourless Cake', price: '$6.75' },
          { name: 'Orange Olive Oil Pistachio Loaf', price: '$7.00' },
          { name: 'Banana Chocolate Walnut Loaf', price: '$7.00' },
          { name: 'Vegan Carrot Pumpkin Spice Loaf', price: '$7.00' },
        ],
      },
      {
        name: 'Tarts, by the slice',
        items: [
          { name: 'Blueberry or Apple Crumb', price: '$6.50', options: ['crumb'] },
          { name: 'Peach, Apricot or Pear Almond', price: '$6.75', options: ['almondTart'] },
          { name: 'Fresh Fruit Tart', price: '$7.25' },
          { name: 'Torta della Nonna', price: '$7.00' },
          { name: 'Lemon Meringue', price: '$6.75' },
        ],
      },
    ],
  },
]

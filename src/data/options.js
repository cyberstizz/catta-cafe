// Choices customers can make. Each choice is [label, extra cost in cents].
// The first choice is picked by default. "always" shows it on the ticket even
// when the customer leaves the first choice.
export const OPTIONS = {
  milk: {
    label: 'Milk',
    choices: [['Regular milk', 0], ['Skim', 0], ['Half & half', 0], ['Oat', 100], ['Soy', 100], ['Almond', 100]],
  },
  syrup: {
    label: 'Syrup',
    choices: [
      ['No syrup', 0], ['Vanilla', 100], ['Caramel', 100], ['Honey', 100], ['Agave', 100],
      ['Macadamia', 150], ['Rose', 150], ['Pistachio syrup', 200], ['Honey lavender', 200],
    ],
  },
  shot: { label: 'Espresso', choices: [['No extra shot', 0], ['Extra shot', 175]] },
  decaf: { label: 'Kind', always: true, choices: [['Regular', 0], ['Decaf', 0]] },
  bacon: { label: 'Add', choices: [['Nothing extra', 0], ['Bacon', 400], ['Turkey bacon', 450]] },
  toast: { label: 'Style', always: true, choices: [['Sweet', 0], ['Savory', 0]] },
  spread: { label: 'Add', choices: [['Nothing extra', 0], ['Peanut butter', 200], ['Nutella', 200]] },
  chicken: { label: 'Add', choices: [['Nothing extra', 0], ['Chicken', 600]] },
  tea: {
    label: 'Tea', always: true,
    choices: [['Peppermint', 0], ['Turmeric ginger', 0], ['English breakfast', 0], ['Jade cloud green', 0], ['Chamomile', 0], ['Earl Grey', 0]],
  },
  cheesecake: { label: 'Flavor', always: true, choices: [['Passion fruit', 0], ['Berry', 0], ['Chocolate', 0]] },
  crumb: { label: 'Flavor', always: true, choices: [['Blueberry', 0], ['Apple', 0]] },
  almondTart: { label: 'Flavor', always: true, choices: [['Peach', 0], ['Apricot', 0], ['Pear', 0]] },
}

// Tabs whose items are sold without sales tax. This is a placeholder:
// the owner or their accountant decides what is taxed.
export const UNTAXED_TABS = ['Baked goods', 'Desserts']
export const TAX_RATE = 0.08875

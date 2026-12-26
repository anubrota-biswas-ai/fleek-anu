/* Starter for the customer story style: copy it, then change the words, names and times.
 * Times are seconds in the finished cut. Cues inside a part count from the part's own start.
 * Draw a few frames first:  node motion/edit.mjs my-edit.js --src cut.mp4 --work folder --still 1.5,4,9 --sheet look.jpg
 */
window.Edit = Motion.story({
  // The two choices to ask about first. All the names are in customer-story.md.
  font: 'milo',   // a font pair
  mark: 'frame',  // a graphical element, a list of them, or 'none'. One shot can have its own: ['words', 0, 3, { ..., mark: 'circle' }]
  names: [],      // names that keep their capital letter when a font pair turns capitals into ordinary words
  // pictures in the work folder, for logos
  images: { /* acme: 'acme.png' */ },
  // from: python3 motion/prep.py cutout cut.mp4 0-3 ...
  mattes: [{ file: 'm0.mkv', from: 0, to: 3 }],
  head: [606, 846], // where words stop on the left and may start on the right

  // Small captions, one per line. {x} opens curly braces, _ keeps two words together, ~ marks a word the transcript spells differently.
  // Leave out anything that is already in big words or on a graphic. Words must be in spoken order.
  captions: { text: `
so it was very
{spreadsheet} based.
` },

  shots: [
    // words around the person: needs a mask for that stretch
    ['words', 0, 2.98, { layout: 'split', left: 'The first', right: 'thing', front: 'I ASKED MILO' }],
    ['ask', 5, 8.5, { text: 'How many orders are late?' }],
    ['name', 16, 20, { name: 'Maya Chen', role: 'Head of Operations', org: 'Acme' }],
    ['sheet', 25.7, 35.7, { file: 'Operations.xlsx', result: 'All together', sub: 'in Milo', mess: 3.85, fix: 7.95 }],
    // no mask needed for these three
    ['words', 36, 38, { layout: 'low', small: 'how quickly', front: 'YOU WORK,' }],
    ['words', 38, 40, { layout: 'right', lines: ['how many', '*doors*', 'we’re going to open,'] }],
    ['words', 40, 43, { layout: 'over', top: 'The whole team', front: 'USES MILO.' }],
    // a full-screen graphic between two pixel wipes. A source is a name, or { image: 'acme', w: 150, h: 44 }
    ['wipe', 46],
    ['flow', 46, 51.2, { title: 'Acme dashboard', sources: ['Platform A', 'Platform B', 'Platform C'] }],
    ['wipe', 51.2],
    ['trends', 52, 57, { names: 'Channel A|Channel B|Channel C' }],
    ['tasks', 60, 70, { jobs: [['Build a proposal', .5, 1.8], ['Build a pitch deck', 2.2, 4]] }], // [words, typing starts, sent]
    ['crm', 72, 74.4, {}],
    ['panel', 74.4, 84, { crop: [560, 20, 474, 586], back: 7.5, steps: [[4.2, 'mail', 'Email to the rep', 'Sent automatically']] }],
    ['hub', 88, 95, { nodes: [['price', 'Pricing', .5], ['box', 'Stock levels', 1.7], ['store', 'Every account', 3.9]] }],
    // the cut to the end card that is already in the footage
    ['end', 100]
  ]
});

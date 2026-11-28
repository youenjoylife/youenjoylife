/* AFTERGLOW — The Family Field Guide. Every page is real-world knowledge.
   Sources are noted so curious players (and parents) can dig deeper. */

const G_ = (id, cat, title, hint, text, fact, src) => { GUIDE[id] = { cat, title, hint, text, fact, src }; };

/* ===== THE SKY ===== */
G_('aurora', 'The Sky', 'Auroras Where They Shouldn\'t Be', 'Look up. Something is wrong with the sky.',
  `<p>Auroras happen when charged particles from the Sun slam into Earth's magnetic field and get funneled toward the poles. They hit oxygen and nitrogen high in the air, which then glow: <b>green</b> (oxygen, about 100–300 km up), <b>red</b> (oxygen, higher up), and <b>purple-blue</b> (nitrogen).</p>
   <p>Normally you only see them near the Arctic or Antarctic. When a huge solar storm hits, the aurora spreads toward the equator. If you see one from somewhere it never appears, the storm is <b>extreme</b>.</p>`,
  'In May 2024, a strong storm pushed auroras as far south as Florida and Mexico. Millions of people photographed them with their phones.',
  'NOAA Space Weather Prediction Center');
G_('solarstorm', 'The Sky', 'Solar Storms & the Power Grid', 'Find out what happened. A radio might help.',
  `<p>The Sun sometimes hurls a giant cloud of magnetized plasma into space, called a <b>coronal mass ejection (CME)</b>. If it hits Earth, it shakes our magnetic field. That creates a <b>geomagnetic storm</b>.</p>
   <p>A shaking magnetic field pushes electric currents through anything long and metal: power lines, pipelines, rail tracks. These <b>geomagnetically induced currents</b> can overheat the giant transformers that run the grid. Those transformers are custom-built and can take a year or more to replace.</p>
   <p>NOAA rates storms from <b>G1 (minor) to G5 (extreme)</b>. Phones, cars, and most small gadgets are usually fine. The long wires are what get hurt.</p>`,
  'In 1989, a geomagnetic storm knocked out power for 6 million people in Quebec, Canada in about 90 seconds. The blackout lasted 9 hours.',
  'NOAA SWPC; Hydro-Québec');
G_('carrington', 'The Sky', 'The Carrington Event of 1859', 'Someone older might know some history...',
  `<p>On September 1, 1859, astronomer Richard Carrington saw a white flash on the Sun. About 17 hours later, the biggest geomagnetic storm on record hit Earth.</p>
   <p>Auroras were seen as far south as Cuba and Hawaii. People in the U.S. Northeast could read newspapers by their light at midnight. Telegraph lines sparked, shocked operators, and set paper on fire. Some telegraphs kept working <b>with their batteries unplugged</b>, running only on storm current.</p>
   <p>Scientists think a Carrington-size storm today would damage power grids across whole continents. That's why grid companies now watch space weather forecasts.</p>`,
  'A near-miss happened in July 2012: a Carrington-class CME crossed Earth\'s orbit. If it had erupted about a week earlier, it would have hit us.',
  'NASA; NOAA SWPC');
G_('polaris', 'The Sky', 'Finding North by the Stars', 'Lost at night? Look up and connect the dots.',
  `<p>In the Northern Hemisphere, <b>Polaris (the North Star)</b> sits almost exactly above the North Pole, so it barely moves all night.</p>
   <ol><li>Find the <b>Big Dipper</b>: seven bright stars shaped like a ladle.</li>
   <li>Take the two stars on the end of the cup, called the <b>pointer stars</b> (Merak and Dubhe).</li>
   <li>Follow the line they make, about five times their distance apart. The first fairly bright star you hit is Polaris.</li></ol>
   <p>Face Polaris and you face north. South is behind you, east to your right, west to your left.</p>`,
  'Polaris isn\'t the brightest star in the sky. It\'s only about the 48th brightest. It\'s useful because it stays still while everything else turns around it.',
  'NASA; Royal Museums Greenwich');
G_('moss', 'The Sky', 'The Moss Myth', 'Some navigation tips are folklore.',
  `<p>"Moss grows on the north side of trees" is one of the most famous survival tips, and one of the least reliable.</p>
   <p>Moss grows wherever it's <b>shady and damp</b>. In a thick forest, near a stream, or on a tree that leans, it can grow on any side, or all of them. Following moss can walk you in circles.</p>
   <p>Better tools: the Sun (rises roughly east, sets roughly west), the North Star, a compass, a paper map, and landmarks you noticed on the way in.</p>`,
  'People who are lost without landmarks tend to walk in circles. A 2009 study tracked volunteers in a forest and a desert. Without the Sun or Moon to guide them, they looped back on their own paths.',
  'Souman et al., Current Biology, 2009');

/* ===== WATER ===== */
G_('rule3', 'Survival Basics', 'The Rule of Threes', 'Gather the family and make a plan.',
  `<p>A rough guide survivalists use to set priorities. In extreme conditions, a person can survive about:</p>
   <ul><li><b>3 minutes</b> without air</li><li><b>3 hours</b> without shelter in harsh weather</li><li><b>3 days</b> without water</li><li><b>3 weeks</b> without food</li></ul>
   <p>The numbers aren't exact. Heat, cold, age, and health change them a lot. The order matters, though. People in a crisis often worry about food first. Air, warmth, and water come before it.</p>`,
  'There\'s an unofficial fourth rule: about 3 seconds without good judgment. Panic causes more trouble than almost anything else. Stop, breathe, think.',
  'Wilderness survival tradition; U.S. military survival training');
G_('waterneed', 'Water', 'How Much Water a Family Needs', 'Count the gallons.',
  `<p>Plan on <b>one gallon (about 3.8 liters) per person per day</b>: about half for drinking, half for cooking and washing. Kids, nursing mothers, sick people, and anyone in hot weather need more.</p>
   <p>Emergency agencies recommend storing <b>at least a 3-day supply</b>, and ideally <b>two weeks</b>. For a family of four, that's 12 gallons minimum and 56 gallons ideally.</p>
   <p>Don't forget pets. A medium dog needs roughly an ounce of water per pound of body weight each day.</p>`,
  'Water weighs about 8.3 pounds per gallon (1 kg per liter). A 5-gallon jug weighs over 40 pounds, which is why wagons, bikes, and teamwork matter.',
  'Ready.gov (FEMA); American Red Cross');
G_('citywater', 'Water', 'Why the Taps Stop', 'The faucet is sputtering...',
  `<p>City water needs electricity. Pumps push water from treatment plants up into water towers and pipes. Gravity from the towers keeps your tap pressure up, but only until they drain.</p>
   <p>In a long blackout, backup generators at the plant may run low on fuel, and pressure slowly drops. Low pressure lets dirty groundwater seep into broken pipes. That's why cities issue <b>boil-water advisories</b> after outages.</p>
   <p><b>Lesson:</b> when the power goes out, fill clean containers right away while the water is still good.</p>`,
  'A single water tower usually holds about a day\'s worth of water for the area it serves.',
  'U.S. EPA; American Water Works Association');
G_('waterheater', 'Water', 'The Secret Tank in Your Basement', 'There\'s a big metal tank downstairs...',
  `<p>A home water heater holds <b>30 to 80 gallons</b> of clean water. In an emergency it's one of the best water sources you have.</p>
   <ol><li>Turn off the gas or the electric power to the heater.</li>
   <li>Let the water cool down. It can scald you.</li>
   <li>Open a hot-water faucet upstairs so air can get in. Otherwise a vacuum holds the water in.</li>
   <li>Open the drain valve at the bottom into a clean container. The first bit may have sediment, so let it settle.</li></ol>
   <p>Don't turn the heater back on until it's full again, or you can burn it out.</p>`,
  'The toilet tank (the back part, not the bowl!) holds another 1–3 gallons. It\'s usable if you don\'t use colored cleaning tablets in it. Treat it before drinking.',
  'Ready.gov; CDC');
G_('toilettank', 'Water', 'Hidden Water: Toilet Tanks & Ice', 'Where else is water hiding in a house?',
  `<p>Hidden water in a home:</p>
   <ul><li><b>Toilet tank</b> (not the bowl): 1–3 gallons. Skip it if you use chemical cleaning tablets.</li>
   <li><b>Ice cubes</b> in the freezer, which melt into drinkable water.</li>
   <li><b>Liquid in canned fruits and vegetables.</b></li>
   <li><b>Water pipes</b>: open the highest faucet, then collect from the lowest one.</li></ul>
   <p>Never drink water from waterbeds, radiators, hot-water heating boilers, or pools. They contain chemicals.</p>`,
  'You can flush a toilet without running water by pouring about a gallon of used wash water straight into the bowl.',
  'CDC; Ready.gov');
G_('rainwater', 'Water', 'Rainwater', 'The barrel out back is half full.',
  `<p>Rain itself is fairly clean, but it picks up bird droppings, dust, and bacteria from roofs and gutters. Water from a rain barrel is great for washing, flushing, and gardens. It must be <b>filtered and disinfected</b> before you drink it.</p>
   <p>Tip: let the first rain of a storm (the "first flush") wash the roof clean before you collect.</p>`,
  'One inch of rain on a 1,000-square-foot roof yields about 600 gallons of water.',
  'Texas A&M AgriLife Extension; CDC');
G_('filter', 'Water', 'Build a Layered Water Filter', 'Sand, gravel, charcoal, cloth...',
  `<p>A homemade filter in a cut-off plastic bottle, from the <b>spout up</b>:</p>
   <ol><li><b>Cloth</b> or a coffee filter over the neck</li><li><b>Crushed charcoal</b> (activated charcoal is best). It traps some chemicals, tastes, and smells.</li><li><b>Fine sand</b>, which catches small particles</li><li><b>Coarse sand</b></li><li><b>Gravel</b> on top, which catches leaves, bugs, and grit</li></ol>
   <p>Pour water on the gravel and let it drip through. The water comes out <b>clearer</b>, but <b>it is NOT safe yet</b>. Bacteria and viruses are tiny enough to slip through. Filtering is step one. Disinfecting is step two.</p>`,
  'Big cities use giant versions of the same idea. Sand filtration has been cleaning drinking water since the early 1800s.',
  'CDC; WHO');
G_('boil', 'Water', 'Boiling Water', 'Heat is the oldest disinfectant.',
  `<p>Boiling is the most reliable way to kill germs in water.</p>
   <ul><li>Let cloudy water settle, or strain it through cloth first.</li>
   <li>Bring it to a <b>rolling boil for 1 minute</b>.</li>
   <li>Above 6,500 feet (2,000 m), boil for <b>3 minutes</b>. Water boils at a lower temperature up high.</li>
   <li>Let it cool and store it in clean, covered containers. Pouring it back and forth between two cups adds air back in and improves the flat taste.</li></ul>
   <p>Boiling won't remove chemicals, fuel, or salt.</p>`,
  'Water boils at about 212°F at sea level, but only about 160°F (71°C) on the summit of Mount Everest. That\'s too cool to cook pasta properly.',
  'CDC: Making Water Safe in an Emergency');
G_('bleach', 'Water', 'Disinfecting with Bleach', 'Not all bleach is the same...',
  `<p>Plain household bleach can make clear water safe from most bacteria and viruses.</p>
   <ul><li>Use <b>regular, unscented</b> liquid chlorine bleach. No scents, no "splash-less," no added cleaners.</li>
   <li>For 6% bleach: <b>8 drops per gallon</b> (about 1/8 teaspoon). For 8.25% bleach: 6 drops per gallon. Double it if the water is cloudy or very cold.</li>
   <li>Stir and <b>wait 30 minutes</b>. It should smell faintly of chlorine. If it doesn't, repeat and wait 15 more minutes.</li></ul>
   <p>Bleach doesn't kill every parasite. Boiling is better if you can.</p>`,
  'Bleach slowly loses strength in the bottle, about 20% a year, which is why old bleach may not work.',
  'CDC; U.S. EPA');
G_('sodis', 'Water', 'Sunlight Disinfection (SODIS)', 'Clear bottles + a sunny day.',
  `<p>The Sun's ultraviolet light and heat can kill germs in water. That's <b>SODIS</b>, short for solar water disinfection.</p>
   <ol><li>Use <b>clear plastic (PET) bottles</b>, 2 liters or smaller, with no labels.</li>
   <li>Fill them with <b>clear</b> water. Filter cloudy water first, because murk blocks UV.</li>
   <li>Lay them flat in full sun for <b>6 hours</b>, or <b>2 days</b> if it's cloudy. A metal roof or foil underneath helps.</li></ol>
   <p>It costs nothing and is used by millions of people around the world.</p>`,
  'SODIS was developed in the 1990s by the Swiss research institute Eawag and is recognized by the World Health Organization.',
  'WHO; Eawag (Swiss Federal Institute of Aquatic Science)');
G_('watersource', 'Water', 'Choosing a Water Source', 'Not all creek water is equal.',
  `<p>When you collect water from nature:</p>
   <ul><li>Choose <b>flowing</b> water over still water.</li>
   <li>Collect <b>upstream</b> of people, animals, roads, and farms.</li>
   <li>Avoid water with a chemical smell, oily sheen, or foam, or with dead animals nearby.</li>
   <li>Clear-looking water can still be full of germs. <b>Always treat it.</b></li></ul>`,
  'Giardia, a common parasite in streams, can cause weeks of stomach trouble. It\'s sometimes called "beaver fever."',
  'CDC; U.S. National Park Service');

/* ===== FOOD ===== */
G_('fridge', 'Food', 'Keep the Fridge Shut!', 'Every time you open it, the cold escapes.',
  `<p>Without power, a closed refrigerator keeps food safe for about <b>4 hours</b>. A full freezer holds its temperature about <b>48 hours</b> (24 if half-full). Every opening lets cold air pour out.</p>
   <ul><li>Food must stay at <b>40°F (4°C) or below</b>. Toss meat, milk, eggs, and leftovers that have been warmer than that for more than 2 hours.</li>
   <li>Eat <b>perishables first</b>, then freezer food, then canned and dry goods.</li>
   <li><b>When in doubt, throw it out.</b> You can't smell or taste dangerous bacteria.</li></ul>`,
  'A full freezer stays cold longer than an empty one because frozen food acts like a block of ice. Filling empty space with jugs of water helps.',
  'USDA FoodSafety.gov');
G_('pantry', 'Food', 'The Emergency Pantry', 'What\'s in the cupboard?',
  `<p>Good emergency foods need no refrigeration, little cooking, and little water: canned beans, fish, and fruit, peanut butter, crackers, oats, dried fruit, nuts, and shelf-stable milk.</p>
   <ul><li>Keep a <b>manual can opener</b>. Electric ones are useless in a blackout.</li>
   <li>Avoid very salty foods when water is short. They make you thirstier.</li>
   <li>Rotate: eat old stock and replace it, first in, first out.</li></ul>`,
  'Canned food usually stays safe far past its "best by" date if the can isn\'t bulging, rusted, or dented along the seams. A bulging can is a hard NO.',
  'USDA; Ready.gov');
G_('foraging', 'Food', 'Foraging: Dandelions Yes, Mushrooms No', 'The park has more food than you think...',
  `<p><b>Dandelions</b> are among the safest wild foods. The leaves, flowers, and roots are all edible, and the leaves are rich in vitamins A, C, and K. Pick them away from roads and lawns that may be sprayed with chemicals.</p>
   <p><b>Wild mushrooms</b> are a different story. Several deadly species look almost exactly like edible ones. The <b>death cap</b> causes liver failure, and symptoms may not start until 6–24 hours later, when damage is already happening.</p>
   <p><b>Rule:</b> never eat any wild plant or mushroom unless an expert has identified it in person. Cooking does not destroy mushroom toxins.</p>`,
  'The death cap mushroom causes most mushroom-poisoning deaths worldwide. It reportedly tastes pleasant.',
  'North American Mycological Association; USDA');
G_('garden', 'Food', 'Growing Food Fast', 'The community garden needs hands.',
  `<p>Some crops go from seed to plate quickly: <b>radishes</b> (about 25 days), <b>lettuce and greens</b> (30–45 days), <b>bush beans</b> (about 50–60 days), and <b>zucchini</b> (about 50 days).</p>
   <p>Beans add nitrogen to the soil through bacteria on their roots, which helps the next crop. Mulch (straw, leaves) keeps soil moist and saves water. Water in the morning or evening, not at noon.</p>`,
  'During World War II, Americans grew almost 40% of the country\'s vegetables in "Victory Gardens" in backyards, schoolyards, and vacant lots.',
  'USDA; National WWII Museum');
G_('zeer', 'Food', 'The Pot-in-Pot Cooler (Zeer)', 'Two clay pots, sand, and water...',
  `<p>A <b>zeer</b> is a fridge with no electricity. Put a small clay pot inside a bigger one, fill the gap with <b>wet sand</b>, and cover it with a damp cloth.</p>
   <p>As water evaporates from the outer pot, it carries heat away. That's the same reason sweat cools you. The inner pot can stay many degrees cooler than the air. Vegetables that wilt in a day can last for weeks.</p>
   <p>It works best in <b>dry, breezy</b> weather, in the shade. Keep the sand wet.</p>`,
  'Nigerian teacher Mohammed Bah Abba popularized the zeer pot in the 1990s and won a Rolex Award for Enterprise in 2000 for it.',
  'Practical Action; Rolex Awards');

/* ===== SAFETY ===== */
G_('gas', 'Home Safety', 'The Rotten-Egg Smell', 'Use your nose in the kitchen.',
  `<p>Natural gas has <b>no smell</b>. Gas companies add a chemical called <b>mercaptan</b> that smells like rotten eggs, so you'll notice a leak.</p>
   <p>If you smell gas:</p>
   <ul><li><b>No flames, no sparks</b>: no matches, lighters, or candles. Don't flip switches or use phones near the smell.</li>
   <li>If it's a small, obvious source like a burner left on, turn it off and open windows.</li>
   <li>If the smell is strong or you can't find the source, <b>leave the house</b> and call the gas company or 911 from outside.</li></ul>`,
  'Humans can smell mercaptan at concentrations of about one part per billion. That\'s like one drop in an Olympic swimming pool.',
  'U.S. Pipeline and Hazardous Materials Safety Administration');
G_('co', 'Home Safety', 'Carbon Monoxide: The Invisible Killer', 'Engines, grills, and stoves make an invisible gas.',
  `<p>Anything that burns fuel (generators, cars, grills, camp stoves, charcoal) makes <b>carbon monoxide (CO)</b>. You can't see, smell, or taste it. It stops your blood from carrying oxygen.</p>
   <ul><li><b>Never</b> run a generator, grill, camp stove, or car inside a home, garage, basement, or tent, <b>even with doors and windows open</b>.</li>
   <li>Keep generators <b>at least 20 feet</b> from the house, with the exhaust pointed away from windows.</li>
   <li>Early symptoms feel like the flu: headache, dizziness, nausea, confusion. Sleeping people can die without waking.</li>
   <li>Have <b>battery-powered CO alarms</b> on every floor.</li></ul>`,
  'CO poisoning is one of the leading causes of death after hurricanes and winter storms. It\'s almost always from generators or grills used indoors.',
  'CDC; U.S. Consumer Product Safety Commission');
G_('candles', 'Home Safety', 'Flashlights Beat Candles', 'Light the safe way.',
  `<p>Candles cause thousands of home fires every year, and the risk jumps during power outages. Use <b>flashlights, headlamps, battery lanterns, glow sticks,</b> or solar lights instead.</p>
   <p>If you must use a candle: put it in a sturdy holder, keep it a foot from anything that burns, never leave it alone, and never use one near the smell of gas.</p>
   <p><b>Never</b> take batteries out of smoke or CO alarms to power something else.</p>`,
  'A headlamp is often the best emergency light. It keeps both your hands free.',
  'National Fire Protection Association; U.S. Fire Administration');
G_('shoes', 'Home Safety', 'Shoes On!', 'What\'s on your feet?',
  `<p>In a disaster, put on <b>sturdy, closed-toe shoes</b> right away. Broken glass, nails, and debris are everywhere after storms and earthquakes, and a cut foot can get infected and take you out of action.</p>
   <p>Many emergency planners recommend keeping a pair of old sneakers and a flashlight under your bed.</p>`,
  'Foot injuries are among the most common injuries after earthquakes, mostly from people walking barefoot through broken glass in the dark.',
  'American Red Cross; Earthquake Country Alliance');
G_('garagedoor', 'Home Safety', 'The Red Cord', 'How do you open an electric garage door with no power?',
  `<p>Every automatic garage door has an <b>emergency release</b>: a red cord with a handle hanging from the opener's rail. Pull it and the door disconnects from the motor, so you can lift it by hand.</p>
   <ul><li>Only pull it when the door is <b>closed</b>. An open door can come crashing down.</li>
   <li>Garage doors are heavy. Lift with your legs, and get help.</li></ul>`,
  'The springs on a garage door hold back hundreds of pounds of tension. Never try to adjust them yourself.',
  'Garage door manufacturers; Consumer Product Safety Commission');
G_('generator', 'Home Safety', 'Using a Generator Safely', 'There\'s a generator in the garage.',
  `<p>A portable generator can run a fridge and a few lights, but it has rules:</p>
   <ul><li><b>Outside only</b>, at least 20 feet from doors and windows, exhaust pointing away from the house.</li>
   <li>Run appliances with heavy-duty <b>outdoor extension cords</b>.</li>
   <li>Never plug it into a wall outlet (see "Backfeeding").</li>
   <li>Let it cool before refueling. Gasoline on a hot engine can ignite.</li>
   <li>Fuel is limited. When gas stations lose power, their pumps stop too. Run the fridge a few hours at a time.</li></ul>`,
  'A typical portable generator burns roughly half a gallon to a gallon of gasoline per hour.',
  'U.S. Consumer Product Safety Commission; FEMA');
G_('breaker', 'Home Safety', 'When the Power Comes Back', 'The breaker panel in the basement...',
  `<p>When power returns after a blackout it can come back with surges and flickers that damage electronics.</p>
   <ul><li>During the outage, <b>unplug</b> computers, TVs, and other sensitive electronics.</li>
   <li>Leave <b>one light switched on</b> so you'll know when the power returns.</li>
   <li>When it's back, wait a few minutes, then turn things on <b>one at a time</b> so you don't overload the system.</li>
   <li>Check the fridge and freezer before eating anything.</li></ul>`,
  'When a whole city\'s fridges, air conditioners, and furnaces restart at once, the demand spike is called "cold load pickup." It can trip the grid right back off.',
  'Ready.gov; utility company guidance');
G_('backfeed', 'Home Safety', 'Backfeeding Kills', 'Your neighbor has a dangerous idea...',
  `<p>Some people plug a generator into a wall outlet using a cord with plugs on both ends. Electricians call it a <b>"suicide cord."</b> It sends electricity backward through your home wiring and out into the power lines.</p>
   <p>The transformer on the pole then <b>steps that voltage up</b> to thousands of volts. That can electrocute <b>line workers</b> repairing the lines, and neighbors too. It can also burn your house down.</p>
   <p>The safe way is a <b>transfer switch</b> installed by a licensed electrician, or plugging appliances directly into the generator.</p>`,
  'Line workers treat every downed line as live for exactly this reason. A lineman\'s motto: "Every wire is hot until proven otherwise."',
  'OSHA; U.S. Consumer Product Safety Commission');
G_('pipes', 'Home Safety', 'Frozen Pipes', 'Water expands when it freezes.',
  `<p>Water expands about <b>9%</b> when it freezes, and that pressure can split metal pipes. When they thaw, they flood.</p>
   <ul><li>If the house will stay below freezing, <b>shut off the main water valve</b> (usually where the pipe enters the house; turn clockwise, "righty-tighty").</li>
   <li>Then <b>open the faucets</b> to drain the pipes, starting high and ending at the lowest faucet.</li>
   <li>With some heat, let faucets drip and open the cabinet doors under the sinks.</li></ul>`,
  'Water is one of very few substances that expands when it freezes. That\'s why ice floats, and why lakes freeze from the top down, which lets fish survive winter.',
  'American Red Cross; Insurance Institute for Business & Home Safety');

/* ===== PEOPLE ===== */
G_('familyplan', 'People', 'The Family Emergency Plan', 'Talk it through together.',
  `<p>Every family should agree on these <b>before</b> a disaster:</p>
   <ul><li><b>Two meeting places</b>: one right outside your home, one outside your neighborhood.</li>
   <li><b>An out-of-area contact</b>. Long-distance calls and texts often get through when local ones don't.</li>
   <li>Important phone numbers <b>written on paper</b>. Phones die.</li>
   <li><b>Jobs</b>: who checks on the neighbors, who handles water, who grabs medicines, who's in charge of pets.</li></ul>
   <p>Kids handle emergencies better when they have a job and know the plan.</p>`,
  'Text messages use far less network capacity than calls. During disasters, a text often gets through when a call won\'t.',
  'Ready.gov; American Red Cross');
G_('phone', 'People', 'Making a Phone Battery Last', 'Your phone is at 3%.',
  `<ul><li>Turn on <b>low-power mode</b> and dim the screen.</li>
   <li>Turn on <b>airplane mode</b> when you don't need it. Hunting for a missing signal drains a battery fast.</li>
   <li>Close apps, turn off Bluetooth and Wi-Fi scanning.</li>
   <li>Charge from a car (with the engine running <b>outdoors</b>), a power bank, or a solar or hand-crank charger.</li>
   <li>Send <b>texts, not calls</b>, to save battery and network capacity.</li></ul>`,
  'Cold drains lithium batteries faster. Keeping your phone in an inside pocket helps in winter.',
  'FCC; FEMA');
G_('radio', 'People', 'Radios That Need No Grid', 'Grandma never travels without hers.',
  `<p>When phones and internet go down, <b>radio</b> still works. Broadcast stations have backup generators, and a radio needs very little power.</p>
   <ul><li><b>Hand-crank and solar radios</b> never need batteries.</li>
   <li><b>AM radio travels farther at night.</b> After dark, AM signals bounce off the upper atmosphere (the ionosphere) and can reach hundreds of miles. That's called skywave.</li>
   <li><b>NOAA Weather Radio</b> broadcasts emergency alerts 24/7 on seven frequencies between 162.400 and 162.550 MHz.</li></ul>`,
  'Car radios run on the car battery. If your house has no power, your car is a radio you already own.',
  'FCC; NOAA; FEMA');
G_('neighbors', 'People', 'Check On Your Neighbors', 'Who on your street might need help?',
  `<p>In most disasters, the first people to rescue survivors aren't firefighters. They're <b>neighbors</b>. After big earthquakes, the large majority of people pulled from rubble are saved by ordinary people nearby.</p>
   <p>Check on older adults, people living alone, people with disabilities, and families with babies. They're most at risk from heat, cold, and missed medicines.</p>`,
  'During the 1995 Chicago heat wave, about 700 people died. Many were elderly people living alone. Neighborhoods where people knew and checked on each other had far fewer deaths.',
  'Eric Klinenberg, "Heat Wave" (2002); FEMA CERT program');
G_('medicine', 'People', 'Medicines in an Outage', 'Grandma\'s pills have rules.',
  `<p>Many medicines have storage limits, often below about <b>77°F (25°C)</b>. Heat, humidity, and sunlight can weaken them.</p>
   <ul><li>Keep a <b>written list</b> of everyone's medicines and doses.</li>
   <li>Try to keep at least a <b>week's supply</b> on hand.</li>
   <li>Some medicines that are normally refrigerated, like many insulins, can stay at room temperature for a limited time, often about 28 days. Check the label or ask a pharmacist.</li>
   <li>Store medicines in a cool, dark place. Never leave them in a hot car.</li></ul>`,
  'Pharmacists can often give an emergency refill during declared disasters, even without a new prescription.',
  'FDA; CDC');
G_('barter', 'People', 'Barter & the Value of Skills', 'Mr. Park doesn\'t want your money.',
  `<p>Money only works because people <b>trust</b> that others will accept it. In a long emergency, with banks and card machines down, people trade useful things and <b>skills</b> instead.</p>
   <p>Knowing how to purify water, give first aid, fix a bike, grow food, or repair a radio can be worth more than cash. Skills can't be stolen, and they don't get used up when you share them.</p>`,
  'The earliest known money, used in ancient Mesopotamia over 4,000 years ago, was weighed barley and silver. People traded long before coins existed.',
  'Smithsonian; Federal Reserve education materials');
G_('community', 'People', 'Resilient Communities', 'Nobody survives alone.',
  `<p>Research after disasters keeps finding the same thing: neighborhoods with strong <b>social ties</b> recover faster than ones that only have money or equipment.</p>
   <p>Neighbors share tools, watch each other's kids, spread accurate news, and spot people in trouble. Programs like <b>CERT</b> (Community Emergency Response Teams) train regular people in basic disaster skills.</p>`,
  'After the 1995 Kobe earthquake in Japan, neighborhoods with strong community groups rebuilt markedly faster.',
  'Daniel Aldrich, "Building Resilience" (2012); FEMA');

/* ===== HEALTH ===== */
G_('heatstroke', 'Health', 'Heat Exhaustion vs. Heat Stroke', 'Mr. Hollis doesn\'t look right.',
  `<p><b>Heat exhaustion</b>: heavy sweating, cold and clammy skin, weakness, nausea, headache, fast weak pulse. <b>Do:</b> move to a cool place, loosen clothes, apply cool wet cloths, sip water.</p>
   <p><b>Heat stroke</b> is an <b>EMERGENCY</b>: body temperature of 103°F or higher, hot red skin (dry <i>or</i> damp), confusion, slurred speech, fast strong pulse, possible fainting.</p>
   <ul><li>Call for medical help.</li>
   <li><b>Cool them fast</b>: shade, remove extra clothes, wet the skin and fan it, and put cold packs on the neck, armpits, and groin.</li>
   <li><b>Don't</b> give drinks to someone who is confused or unconscious. They could choke.</li></ul>`,
  'Sweat only cools you when it evaporates. In very humid weather it just drips off, which is why humid heat waves are so dangerous.',
  'CDC; National Weather Service');
G_('ors', 'Health', 'Oral Rehydration Solution', 'Diarrhea is a water emergency.',
  `<p>Diarrhea drains water and salts from the body. In children it can turn deadly in days. <b>Oral rehydration solution (ORS)</b> replaces both.</p>
   <p>The WHO home recipe: <b>6 level teaspoons of sugar + ½ level teaspoon of salt</b> in <b>1 liter of clean water</b>. Sip it often. Keep feeding the sick person too.</p>
   <p>Get medical help for blood in the stool, high fever, no urine, or a very sleepy child.</p>`,
  'ORS is one of the most important medical advances of the 20th century. It has saved an estimated 70 million lives. The sugar helps the gut absorb the salt and water.',
  'World Health Organization; UNICEF');
G_('sanitation', 'Health', 'Sanitation Saves Lives', 'Kids on the street are getting sick.',
  `<p>After disasters, <b>disease</b> often hurts more people than the disaster itself. Most of it spreads through human waste getting into water and onto hands.</p>
   <ul><li>Keep toilets and latrines at least <b>100 feet (30 m)</b> from water sources, and downhill.</li>
   <li><b>Two-bucket toilet:</b> one bucket for pee, one for poop, lined with a bag. Cover each use with sawdust, dirt, or ash to stop smell and flies.</li>
   <li>Wash hands with soap for <b>20 seconds</b> after the toilet and before food.</li></ul>`,
  'Handwashing with soap can cut diarrheal illness by around 30–40%. It\'s one of the cheapest life-saving tools there is.',
  'CDC; WHO; Sphere Handbook');
G_('tippytap', 'Health', 'The Tippy Tap', 'A sink made from a jug and a stick.',
  `<p>A <b>tippy tap</b> is a hands-free handwashing station made from a jug, sticks, and string.</p>
   <ol><li>Poke a small hole near the jug's cap and hang it from a stick between two posts.</li>
   <li>Tie a string from the jug's handle to a stick on the ground as a foot pedal.</li>
   <li>Step on the pedal: the jug tips and pours a thin stream. Release it and it stops.</li>
   <li>Hang a bar of soap on a string nearby.</li></ol>
   <p>Your hands never touch the jug, so germs don't spread, and it uses only a few spoonfuls of water per wash.</p>`,
  'A wash with a tippy tap can use as little as about 40 mL of water. Washing under a running faucet can use ten times that.',
  'UNICEF; Tippytap.org');
G_('hypothermia', 'Health', 'Hypothermia & the "Umbles"', 'Theo\'s been out in the cold too long.',
  `<p>Hypothermia is when your body loses heat faster than it makes it. Watch for the <b>"umbles"</b>: someone who <b>stumbles, mumbles, fumbles, and grumbles</b>. Shivering is an early sign. If shivering <i>stops</i> while they're still cold, it's getting worse.</p>
   <ul><li>Get them out of the wind and wet.</li>
   <li>Replace <b>wet clothes with dry</b>.</li>
   <li>Insulate them from the ground, and wrap them in blankets or an emergency blanket.</li>
   <li>Warm the <b>core</b> (chest, neck, armpits) first. Skin-to-skin contact in a sleeping bag works.</li>
   <li>Give <b>warm, sweet drinks</b> only if they're alert enough to swallow. <b>No alcohol.</b></li>
   <li>Handle them gently. Severe hypothermia is a medical emergency.</li></ul>`,
  'Hypothermia can happen at 50°F (10°C) if you\'re wet and in the wind. It doesn\'t need snow.',
  'CDC; Wilderness Medical Society');
G_('frostbite', 'Health', 'Frostbite: Don\'t Rub It', 'Old tips can make injuries worse.',
  `<p>Frostbite is frozen skin and tissue, usually on the fingers, toes, nose, and ears. Skin turns white or grayish-yellow and feels numb or waxy.</p>
   <ul><li><b>Never rub</b> frostbitten skin or rub it with snow. Ice crystals in the tissue tear it.</li>
   <li>Rewarm in <b>warm (not hot)</b> water, about body temperature, or with body heat, like fingers in an armpit.</li>
   <li><b>Don't thaw it if it might refreeze.</b> Freeze-thaw-freeze does much more damage.</li>
   <li>Don't use heating pads or a fire. Numb skin burns easily.</li></ul>`,
  'Rubbing frostbite with snow was standard advice for centuries. It\'s now known to make the damage worse.',
  'Mayo Clinic; CDC');
G_('firstaid', 'Health', 'The Family First Aid Kit', 'The kit in the hall closet...',
  `<p>A good home kit includes: bandages in several sizes, gauze, medical tape, antiseptic wipes, tweezers, scissors, gloves, pain and fever relievers, antihistamines, an emergency blanket, a whistle, and a first-aid manual.</p>
   <p>Clean every cut with clean water. In an emergency, small wounds get infected easily, and infection is the real danger.</p>`,
  'A plain whistle is in most good kits. Three blasts is the international signal for distress.',
  'American Red Cross');

/* ===== FIRE & WARMTH ===== */
G_('layers', 'Fire & Warmth', 'Dress in Layers (Cotton Kills)', 'Not all clothes are warm when wet.',
  `<p>Three layers beat one big coat:</p>
   <ol><li><b>Base layer</b> (against skin): wool or synthetic, which pulls sweat away.</li>
   <li><b>Insulating layer</b>: fleece, wool, or down, which traps warm air.</li>
   <li><b>Shell</b>: blocks wind and water.</li></ol>
   <p><b>"Cotton kills"</b> is a saying among hikers. Wet cotton loses nearly all its insulation and pulls heat from your body. Wool stays warm even when damp.</p>
   <p>Cover your head, hands, and feet. Your head doesn't lose "half your body heat" (that's a myth), but any uncovered skin loses heat.</p>`,
  'The "you lose 40–50% of heat through your head" myth comes from a flawed 1950s military study. The subjects were in arctic suits with only their heads uncovered.',
  'BMJ (2008); REI Expert Advice');
G_('oneroom', 'Fire & Warmth', 'Heat One Room, Not the House', 'Shrink your world to stay warm.',
  `<p>When there's no furnace, pick <b>one small room</b>, ideally with a safe heat source and few windows, and move the whole family in.</p>
   <ul><li>Close the doors to other rooms.</li>
   <li>Hang <b>blankets over windows and doorways</b>. Even a thin barrier traps a layer of air.</li>
   <li>Roll a towel along the bottom of doors to block drafts.</li>
   <li>Sleep close together. Each person gives off about as much heat as a 100-watt bulb.</li>
   <li>Eat. Your body makes heat by digesting food.</li></ul>`,
  'Pitching a tent indoors and sleeping in it with the family is a real trick from winter storms. The small space holds your body heat.',
  'Ready.gov; National Weather Service');
G_('fireplace', 'Fire & Warmth', 'Using a Fireplace Safely', 'Look up the chimney before you light it.',
  `<ul><li><b>Open the damper</b>, the metal flap inside the chimney, before lighting. If it's closed, smoke and carbon monoxide pour into the room.</li>
   <li>Burn only <b>dry, seasoned firewood</b>, wood that has dried 6+ months. Wet wood smokes, makes less heat, and coats the chimney with flammable creosote.</li>
   <li><b>Never burn charcoal indoors</b>, and never burn trash, painted wood, or plastics.</li>
   <li>Keep everything 3 feet away, use a screen, and have a <b>working CO alarm</b>.</li></ul>`,
  'Seasoned firewood has cracks in its ends, feels lighter, and makes a hollow "clack" when two pieces are knocked together. Wet wood makes a dull thud.',
  'U.S. Fire Administration; EPA Burn Wise');
G_('firetriangle', 'Fire & Warmth', 'The Fire Triangle', 'Fire needs three things.',
  `<p>Every fire needs <b>heat, fuel, and oxygen</b>. Take away any one and it dies.</p>
   <p>Build a fire in stages, smallest to largest:</p>
   <ol><li><b>Tinder</b>: things that catch from a spark or match, like dryer lint, paper, dry grass, or birch bark.</li>
   <li><b>Kindling</b>: sticks from pencil-thin to thumb-thick.</li>
   <li><b>Fuel</b>: wrist-thick and bigger logs, added once the kindling burns strongly.</li></ol>
   <p>Leave gaps. A fire packed too tight smothers itself.</p>`,
  'Firefighters use the same triangle: water removes heat, foam removes oxygen, and firebreaks remove fuel.',
  'U.S. Forest Service; NFPA');
G_('firealt', 'Fire & Warmth', 'Fire Without Matches', 'Science can make a spark.',
  `<ul><li><b>Steel wool + 9-volt battery:</b> touch both battery terminals to fine steel wool. The thin strands carry current, heat up, and glow. Keep batteries and steel wool stored apart!</li>
   <li><b>Magnifying glass:</b> focus sunlight to a tiny bright dot on dark tinder. It needs strong sun.</li>
   <li><b>Ferrocerium rod:</b> scraping it throws sparks of about 3,000°F, even when wet.</li></ul>`,
  'Steel wool burns because its strands are so thin that iron, which normally just rusts slowly, can react with oxygen all at once.',
  'Scouting America Fieldbook; U.S. Forest Service');
G_('snowwater', 'Water', 'Don\'t Eat the Snow', 'Snow everywhere, and you\'re thirsty...',
  `<p>Eating snow lowers your core temperature and makes your body burn energy to melt it. That's a bad trade when you're already cold. <b>Melt it first</b>, then disinfect it like any other outdoor water.</p>
   <p>Snow is mostly air. About <b>10 inches of fresh snow melts into roughly 1 inch of water</b>, though wet snow holds more. Add a little water to the pot first so the snow doesn't scorch.</p>`,
  'Polar explorers carry far more stove fuel than you\'d think, because most of it goes to melting snow for drinking water.',
  'National Weather Service; NOLS');
G_('whistle', 'Fire & Warmth', 'Three of Anything Means Help', 'A tiny tool in the first aid kit.',
  `<p>The international distress signal is <b>three of anything</b>: three whistle blasts, three flashes of light, three fires in a triangle. Two blasts is a common reply.</p>
   <p>A whistle carries much farther than a voice and uses far less energy. Lost kids are taught to <b>stay put and blow a whistle</b>, which makes them much easier to find.</p>`,
  'The SOS signal in Morse code (· · · — — — · · ·) was adopted internationally in 1906. It was chosen because it\'s easy to send and hard to mistake.',
  'U.S. Search and Rescue guidance; International Radiotelegraph Convention');
G_('stop', 'Fire & Warmth', 'S.T.O.P. When You\'re Lost', 'Panic is the enemy.',
  `<p>Search-and-rescue teams teach <b>S.T.O.P.</b></p>
   <ul><li><b>S</b>top: stay where you are. Moving makes it harder to find you.</li>
   <li><b>T</b>hink: what do you have? What do you know?</li>
   <li><b>O</b>bserve: weather, landmarks, daylight left, dangers.</li>
   <li><b>P</b>lan: make a plan, then act on it calmly.</li></ul>`,
  'Most lost people are found within 24 hours, and most often by searchers when they stay put.',
  'U.S. Forest Service; National Association for Search and Rescue');

/* ===== COMMUNICATION ===== */
G_('ham', 'Communication', 'Ham Radio Heroes', 'Mr. Hollis has antennas on his roof.',
  `<p><b>Amateur ("ham") radio</b> operators are licensed hobbyists who can talk across town or around the world with their own equipment, no towers or internet required.</p>
   <p>In disasters they become a lifeline. Groups like <b>ARES</b> (Amateur Radio Emergency Service) pass messages for hospitals, shelters, and emergency managers when everything else fails. Radios can run off car batteries and solar panels.</p>
   <p>Each operator has a unique <b>call sign</b>, like W4HLS, issued by the government.</p>`,
  'After Hurricane Maria hit Puerto Rico in 2017, ham radio operators handled emergency messages for weeks while most cell towers were down.',
  'ARRL (National Association for Amateur Radio); FEMA');
G_('phonetic', 'Communication', 'The Phonetic Alphabet', 'Is that a B, a D, or an E?',
  `<p>Over a crackly radio, "B," "D," "E," "P," and "T" all sound alike. So radio operators, pilots, and soldiers use code words:</p>
   <p>Alfa · Bravo · Charlie · Delta · Echo · Foxtrot · Golf · Hotel · India · Juliett · Kilo · Lima · Mike · November · Oscar · Papa · Quebec · Romeo · Sierra · Tango · Uniform · Victor · Whiskey · X-ray · Yankee · Zulu</p>
   <p>Numbers are said digit by digit: "four," "niner" (so it isn't confused with "five").</p>`,
  'The NATO phonetic alphabet was finalized in 1956 after testing on speakers of 31 nationalities to find words that are clear in many accents.',
  'International Civil Aviation Organization; NATO');
G_('solar', 'Communication', 'Charging With the Sun', 'A solar panel and a battery...',
  `<p>A <b>solar panel</b> turns sunlight into electricity. It can charge a <b>12-volt battery</b>, like a car battery, which then runs a radio, lights, or phone chargers at night.</p>
   <ul><li>Use a <b>charge controller</b> between panel and battery so you don't overcharge it.</li>
   <li>Point the panel at the Sun and keep it clear of shade. Even a little shade cuts output a lot.</li>
   <li>Small solar garden lights store a day's sunshine too. They make great indoor night-lights in a blackout.</li></ul>`,
  'Enough sunlight hits Earth in about one hour to power all of human civilization for a year.',
  'U.S. Department of Energy; NREL');

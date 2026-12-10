/* Homestead, Chapter One: places, nodes and the things you can touch.
 Loaded by index.html as a plain script. Story text only: art, sound and engine live in index.html. */
HS.register({id:'ch1',chapter:{id:'ch1',order:1,title:'Chapter One',start:'start',end:'chapter'},nodes:{
 start:{art:'black',where:'',t:["The first page. No light to write by, so the letters run big.","{slow}The lights went out.{/slow}","Not the power. Everything. The hum in the walls, the glow of the screens, the far sound of traffic. It is so quiet I can hear my own pulse.","I'm writing this in the dark, by feel. I don't know what comes next."],c:[["Wait in the dark","wait"],["Reach for the door","door"]]},
 wait:{art:'black',t:["I wait. My eyes don't adjust, because there is nothing to adjust to.","Then, very faintly, a smell I don't expect in a city apartment. {pause} Woodsmoke."],c:[["Follow the smell","road"]]},
 door:{art:'black',t:["My hand finds the door. It is cool, and it opens onto night air, not a hallway.","Somewhere far off an owl asks one soft question, and waits, as if the answer might be me."],c:[["Walk","road"]]},
 road:{art:'road',where:'The road',t:["Gravel under my shoes. A road under more stars than I have ever seen. The smoke smell, stronger now.","Every hundred steps or so, a careful stack of stones: flat ones low, small ones high, leading upward.","Someone built these for whoever would come next. {note:whoever. me?}","I touch the top stone of the first one as I pass. It's cool, and it doesn't rock."],c:[["Follow the cairns","gate"],["Stop and look up","look"]]},
 look:{art:'road',t:["I stop. The sky is so full it looks crowded. A pale river of light runs through the middle of it.","I notice I am not afraid. I notice that I expected to be."],c:[["Keep walking","gate"],["Lie down in the road a moment","lookdown",way('sit')]]},
 gate:{art:'gate',where:'The gate',t:["The last cairn stands at a five-bar gate. Beyond it: a cob house with grass growing on its roof, a dark red barn, a ring of stones, a pond edged with cattails.","Carved into the beam over the gate, worn smooth by hands:",{v:"Let go, and go in."}],c:[["Go in","yard"],["Stand here a while","gatewait"]]},
 gatewait:{art:'gate',t:["I stand at the gate. Nothing hurries me.","After a while I notice the gate was never latched. It swings a little in the breeze, the way a door is left open for someone expected.","Expected. I look at that word on the page a long time."],c:[["Go in","yard"]]},
 yard:{art:'yard',where:'The homestead',t:s=>yardText(s),c:s=>yardChoices(s)},

 /* ---- fire circle ---- */
 fire:{art:'fire',where:'The fire circle',t:s=>s.lit?["The fire is going. It doesn't need me right now, and that feels like a kind of welcome."]:["A ring of stones, swept clean. Beside it, a basket of dry grass and cattail fluff, a heap of twigs, and split wood stacked under a lean-to, as if someone knew I was coming.",{v:"Do you want to make a fire?"}],c:s=>s.lit?[["Sit with it","firesit"],back()]:[["Yes. Let me try","firehow",way('try')],["Let me look first","firewatch",way('watch')],["No. I'll just sit","firesit",way('sit')]]},
 firewatch:{art:'fire',t:["There is no teacher here. So I look at what is here.","The things are laid out like a sentence, smallest to largest: fluff, grass, twigs no thicker than a match, sticks like fingers, then the split wood. Only dry wood. None of it green.","Small things catch first, and hand their heat up to the next. I can feel the idea of it before I understand it."],c:[["Now I'll try","firehow"]]},
 firehow:{art:'fire',t:["Beside the wood, two ways in.","A small box of matches, its corners gone soft from pockets.","And a straight dry stalk, grey and light as bone, lying across a board of soft wood with a notch cut in its edge. The notch is scorched black. Someone has done this here many times.",{v:"Which way is yours tonight?"}],c:[["The matches","matches"],["The hand drill","drill"]]},
 matches:{art:'fire',fx:s=>{s.lit=1;s.how='matches'},t:["I strike one. A hiss, a bloom of sulphur, a small flame shaking in my cupped hands.","I hold it under the grass. The grass takes it and hands it up to the twigs, and the twigs to the sticks, the way the pile seemed to ask.","It works. I'm glad the box was there.","I shake the box. It rattles thin. {note:only a few left}"],c:[["Watch the fire","firewhy"]]},
 drill:{art:'fire',t:["I set the stalk in the notch and spin it between my palms, pressing down. My hands slide to the bottom; I lift them back up, spin again.","A thread of smoke. Then my arms burn, and the smoke dies."],c:[["Spin harder","drillhard",way('try')],["Slow down and breathe","drillslow",way('feel')],["Put it down and sit a while","drillslow",both(way('sit'),s=>s.rested=1)]]},
 drillhard:{art:'fire',t:["{fast}I spin as hard as I can. Faster. The stalk jumps out of the notch.{/fast} My palms sting.","Nothing laughs at me. The stones just wait."],c:[["Try again, slower","drillslow",way('try')],["Use the matches after all","matches"],["Put it down and walk away a while","drillaway",way('sit')]]},
 drillslow:{art:'fire',fx:s=>{s.lit=1;s.how='drill'},t:s=>[s.rested?"I sit back and watch the light go out of the sky. When I pick up the stalk again, my hands feel like someone else's: slower, surer.":"I breathe out. Long strokes, steady, pressing down, not rushing.","Smoke rises and keeps rising. Dark dust gathers in the notch, and in it, a coal, glowing as if it had been in there the whole time, waiting for me to quit.","I tip it into the grass and breathe on it, gently, then a little more. {slow}The bundle blooms into flame in my hands.{/slow}","~~I did it.~~ It came.",{v:"It is not always this kind. Some take a month of tries."}],c:[["Set it in the ring","firewhy"]]},
 firewhy:{art:'fire',t:s=>[s.how=='drill'?"I made this. My hands are still shaking a little, and there is soot on this page.":"The fire settles in and begins to talk to itself.",{v:"What draws you to the fire?"}],c:[["Warmth. Safety.","firefelt",s=>s.ff=1],["It feels like company","firefelt",s=>s.ff=2],["I don't know yet","firefelt",s=>s.ff=3]]},
 firefelt:{art:'fire',t:s=>[["The fire doesn't promise me safety. It keeps me warm while I work out what safety means now.","I sit closer. I could swear the fire leans toward me, the way someone leans in to listen.","That's all right. The fire doesn't know either. It burns anyway."][s.ff-1]],c:[["Feed it, slowly","firefeed",way('feel')],back()]},
 firesit:{art:'fire',t:["I sit by the stones. After a while I realize the quiet isn't empty. It's full of small things: a cricket, the grass settling, my own breath.",{v:"Sitting is also a way of beginning."}],c:[["Stay until the stars thicken","firestars",way('sit')],back()]},

 /* ---- barn ---- */
 barn:{art:'barn',where:'The barn',t:["A lantern hangs lit in the barn, though I didn't see anyone light it. A goat lifts her head and looks at me, chewing, unimpressed. Her udder is full.","A clean pail sits beside a low stool.",{v:"Do you want to milk her?"}],c:[["Yes. I'll just try","milktry",way('try')],["Let me watch her first","milkwatch",way('watch')],["Not tonight","barnleave"]]},
 milktry:{art:'barn',t:["I grab and pull ~~like I know what I'm doing~~. She steps sideways and sets one hoof squarely in the pail. It clangs over.","She looks at me. I look at her. {note:mud on this page. hers}",{v:"What would you like to do with that?"}],c:[["Try again, differently","milkfeel",way('try')],["Ask her","milkask",way('ask')],["Leave her be","barnleave"]]},
 milkwatch:{art:'barn',t:["I lean on the post and watch. She notices everything: my breath, the scrape of my boot, the moth at the lantern.","When a swallow startles in the rafters, her whole body tightens, and the full udder seems to close like a hand.",{v:"What does she need from you, before she gives anything?"}],c:[["Calm","milkfeel",s=>s.need2='calm'],["Time","milkfeel",s=>s.need2='time'],["To be asked","milkask",way('ask')]]},
 milkask:{art:'barn',t:["I feel foolish. I ask anyway, out loud, quietly. \"May I?\"","Her ear turns toward me. She goes on chewing. Something in my own hands loosens, and I notice they had been afraid.","Tacked to the post, on the back of a feed-store receipt, in a quick slanting hand:",{l:"Juniper won't let down if my hands are scared. So today I asked her. Out loud. The pail filled."}],c:[["Sit down beside her","milkfeel",way('feel')]]},
 milkfeel:{art:'barn',t:s=>[s.need2=='time'?"I wait until she forgets I'm new.":"I let my breath slow until hers does.","I sit low, my shoulder against her warm flank so she knows where I am. A damp cloth for the udder. Then my hand, closing around the teat from the top down.","Squeeze, don't pull. Rhythm, not strength. I don't get it right. Then, almost by accident, I do."],c:[["Keep going","milkgood"],["Stop. Notice my hands first","milkfear",way('feel')]]},
 milkgood:{art:'barn',fx:s=>s.milk=1,t:["The first stream misses entirely. The second rings against the pail. Then a rhythm, and the sound changes as it fills, from ringing to a soft hiss in foam.","She goes back to her hay. She has decided I will do.",{v:"Who taught you that? The barn? The goat? You?"}],c:[["Strain it and set it somewhere cool","milkcool"]]},
 milkcool:{art:'barn',t:["I strain it through a cloth into a clean jar. It's warm as a hand.","I lower it into the trough. The cold water climbs the glass, and the warmth goes out of the milk into the dark.","Milk is alive, the barn seems to say. Keep it cool and it keeps.",{v:"Your hands smell of her. What do you feel?"}],c:[["Proud","barnfelt",s=>s.bf=1],["Humbled","barnfelt",s=>s.bf=2],["Strangely at home","barnfelt",s=>s.bf=3]]},
 barnfelt:{art:'barn',t:s=>[["Proud, then. Let it be a small pride, the kind that wants to come back in the morning.","Humbled. She would agree, if she cared to.","The lantern ticks. The goat sighs through her nose. Nobody argues."][s.bf-1]],c:[["Stay with her a while","barnstay",way('sit')],back()]},
 barnleave:{art:'barn',t:["I leave her chewing. At the door I look back. She has already forgotten me, or seems to.","The lantern hums. The pail waits by the stool, clean and empty, and doesn't hold it against me.","The barn will still be teaching tomorrow. Some things wait better than people do."],c:[back()]},

 /* ---- water ---- */
 water:{art:'water',where:'The pond',t:["Cattails, still water, the sky laid flat on it. The air is a whole coat cooler here.","Mud at the edge, printed with small feet: bird, something with claws, something with hooves.","Uphill, out of sight, water is moving. I hear it before I see anything.",{v:"What do you want here?"}],c:[["To drink","drink"],["To follow that sound","ditch",way('feel')],["Just to listen","listen",way('sit')]]},
 drink:{art:'water',t:["I kneel. The water is clear at the edge, and I am very thirsty.","But something in me hesitates. Still water. Animals drink here. I don't know where it has been.",{v:"Where does it come from, before it comes here?"}],c:[["Follow the ditch uphill","ditch",way('watch')],["Cup some and smell it first","drinksmell",way('watch')],["Go back to the yard","yard",s=>s.visits++]]},
 ditch:{art:'ditch',where:'The ditch',t:["Followed the moving water up between willows. The ground went soft underfoot. There's mud on this page now.","It comes to a wooden gate set into the bank: a board in a frame, a wheel on top, raised a hand's width.","Someone set it just so.",{v:"Do you touch it?"}],c:[["Lift it a little","gateup",way('try')],["Leave it as it is, and watch","gateleave",way('watch')],["Keep following, up to the creek","creek"]]},
 gateup:{art:'ditch',t:["I turn the wheel. The board rises and the ditch leaps, brimming, faster. Far below, I hear the pond change its voice.","{fast}Then, a little way down, water spills over a low place in the bank and starts across the field where nothing asked for it.{/fast}","I lower the board back to where it was. The water settles. So do I.",{v:"Small changes up here travel a long way down."}],c:[["Go on to the creek","creek"],back()]},
 gateleave:{art:'ditch',t:["I crouch and watch. The water bends around a stone, slows on the inside of a curve, hurries where the ditch narrows. It knows the land better than I do.","Willows lean where it pools. Grass greens where it seeps. The whole slope is a map, if I look long enough.",{v:"Some say watch a whole year before you change anything."}],c:[["Go on to the creek","creek"],["Read the slope a while longer","ditchread",way('watch')]]},
 creek:{art:'creek',where:'The creek',t:["The ditch takes its water from a creek: loud, cold, coming down out of the dark high country between spruce.","I put my hand in. It aches almost at once, a clean ache, up to the wrist bone. {note:the ink ran here}",{v:"Water from somewhere you have never been. What pulls you to it?"}],c:[["It's alive","creekfelt",s=>s.wf=1],["It's going somewhere","creekfelt",s=>s.wf=2],["I'm not, really. I'm cold","creekfelt",s=>s.wf=3]]},
 creekfelt:{art:'creek',fx:s=>s.water=1,t:s=>[["It is. It doesn't stop being alive just because I'm watching.","The creek doesn't wait for me. It doesn't leave me behind, either.","Honest. The creek doesn't mind. I'll come back in daylight, maybe, and see where it begins."][s.wf-1]],c:[["Follow it a little higher","creekup",way('feel')],back("Walk back down to the yard")]},
 listen:{art:'water',t:["I sit on the bank. Frogs start again, one by one, as if they'd been waiting for me to settle.","{slow}A pale shape drinks at the far edge of the pond.{/slow} A stag. It lifts its head and looks straight at me.",{v:"You have nothing in your hands. What do you feel?"}],c:[["Wonder","stagpond",s=>s.sp=1],["Hunger","stagpond",s=>s.sp=2],["Nervous","stagpond",s=>s.sp=3]]},
 stagpond:{art:'water',stag:1,fx:s=>s.stagSeen=1,t:s=>[["It holds my eyes a long moment, then turns and walks, not runs, into the dark.","Honest. The thought of meat crosses me, and the stag seems to know it. It doesn't run. It just goes.","My heart is going hard. The stag watches me until I breathe out, and only then turns away. As if it was waiting for that."][s.sp-1],{v:s.sp==2?"Would you know what to do with it, if you did take it? There is a shed on this land that teaches that.":"You have a feeling you'll meet again."}],c:[back()]},

 /* ---- house ---- */
 house:{art:'house',where:'The house',t:["The house is low and round-shouldered, its walls smooth earth, grass growing on its roof. The door is heavy wood.","I have the oddest feeling it is aware of me.",{v:"Knock, or just go in?"}],c:[["Knock","knock",way('ask')],["Go in","housein"],["Walk around it first","housewalk",way('watch')]]},
 knock:{art:'house',t:["I knock. Nobody answers. But the house settles, a long low creak in the timbers, the way a person shifts in a chair to make room."],c:[["Go in","housein"]]},
 housein:{art:'inside',fx:s=>{s.doorOpen=1;s.house=1},t:s=>[s.hs?"The room waits around me, patient as an animal.":"The door opens before I push. Inside: a cold stove, a long table, a bed under a wool blanket, an oil lamp. On the table, a letter. {slow}My name is on it.{/slow}",{v:"What first?"}],c:s=>{const o=[];if(!s.stove)o.push(["The stove","stove"]);if(!s.lamp)o.push(["The lamp","lamp"]);if(!s.letter)o.push(["The letter","letter"]);if(o.length<3)o.push(["Sit at the table","houserest"]);return o.slice(0,3)}},
 stove:{art:'inside',fx:s=>s.hs=1,t:["Cast iron, cold as a stone in a creek. I lay my palm on the top and the cold comes up my arm.","A woodbox beside it, full of split wood, dry and grey, and a tin of curled shavings.",{v:"How will you wake it?"}],c:s=>[["Small, and patient","stovelit",way('feel')],["Big, to warm the room fast","stovesmoke",way('try')]].concat(s.lit?[["The way the fire circle taught me","stovelit",way('watch')]]:[])},
 stovesmoke:{art:'inside',t:["{fast}I pack it full. It roars, then sulks, then fills the room with smoke that stings my eyes.{/fast} I open the door and stand coughing in the dusk.","When I come back, it has burned down to a quiet bed of coals, and the iron has begun to tick."],c:[["Feed it small, now","stovelit"]]},
 stovelit:{art:'inside',fx:s=>s.stove=1,t:["Small fire, long heat. The iron ticks as it warms. The house has been cold a long time, and it warms slowly, the way a person wakes.","I hold my hands out to it like someone saying hello."],c:[["Look around the room","housein"]]},
 lamp:{art:'inside',fx:s=>{s.lamp=1;s.hs=1},t:["I lift the glass chimney and light the wick. The flame stands up, wavers, settles.","Light runs out across the table, up the walls, through the window and out over the yard.","Somewhere out there the dark has a small gold square in it now. Anyone on the road tonight would see it and know someone is home.","For the first time since the dark, I feel held. I can see what I'm writing."],c:[["Look around the room","housein"]]},
 letter:{art:'inside',fx:s=>{s.letter=1;s.hs=1},t:["My name, in a hand I don't know. {pause} Or almost know. The paper is soft from waiting.",{v:"Are you ready to know who knew you were coming?"}],c:[["Open it","letteropen",way('ask')],["Not yet","housein",s=>s.letterLater=1]]},
 letteropen:{art:'inside',fx:s=>s.letterOpen=1,t:[{l:"Whoever you are: the house knows more than I did. Let it teach you."},{l:"Nothing here needs to be done all at once. Watch before you change anything. When you fail, and you will, it isn't the end of anything. It is how the land talks back."},{l:"The land doesn't respond to control. It responds to relationship. The stag will come. Don't hurry it."},"There is no name at the bottom. Only a small drawing of a cairn.","The letters lean the way a voice through a wall is familiar. I can't place it."],c:[["Fold it and keep it","housein"]]},
 houserest:{art:'inside',t:["I sit at the long table. The chair fits me as if it had been waiting for my shape.",{v:"What is this house to you, so far?"}],c:[["Shelter","yard",both(s=>s.hf='shelter',s=>s.visits++)],["A teacher","yard",both(s=>s.hf='teacher',s=>s.visits++)],["I don't know yet","yard",both(s=>s.hf='unknown',s=>s.visits++)]]},

 /* ---- garden and root cellar ---- */
 garden:{art:'garden',where:'The garden',t:["The garden has gone to seed in the dusk: dead vines, heavy squash lying in the rows, a few tall poles leaning together. Into the hillside beyond, a low wooden door: the root cellar.",{v:"Where do your hands want to go?"}],c:[["Into the soil","soil",way('feel')],["Dig where the dead vines are","potatoes",way('try')],["The cellar door","cellar"]]},
 soil:{art:'garden',t:["I kneel and push my hand in. It is cool, and gives, and crumbles. It smells sweet, almost like bread. Something small moves away from my fingers.","I stay longer than I meant to. {note:dirt under every nail. keeping it}",{v:"What are you noticing?"}],c:[["That it's alive","potatoes",s=>s.sn=1],["That I've never done this","potatoes",s=>s.sn=2]]},
 potatoes:{art:'garden',t:s=>[s.sn==1?"Alive, and full of things I can't see. I keep that.":s.sn==2?"Then this is the first time. There is only ever one of those.":"","A fork leans in the row. I drive it in hard and lift, and there, speared clean through, is a potato.",{v:"The ground handed you that. How do you ask it for the next one?"}].filter(Boolean),c:[["Dig wider, slower","potatoes2",way('try')],["Use my hands","potatoes2",way('feel')]]},
 potatoes2:{art:'garden',fx:s=>s.garden=1,t:["They come up out of the dark like eggs from a nest, pale and cold.","I brush the loose soil off gently and don't wash them. They want a warm, dark rest before the cellar, to thicken their skins. The garden seems to know this the way I know my own name."],c:[["Lay them out to cure first","cure",way('watch')],["Carry them to the cellar","cellar"]]},
 cellar:{art:'cellar',where:'The root cellar',fx:s=>s.cellar=1,t:["Stone steps down into the hill. The air changes: cool, still, a little damp, smelling of earth and apples.","Shelves of jars catch what's left of the dusk. Bins of sand for roots. Squash up high, where it's drier.","The cellar keeps things the way the ground does: cool and dark and patient. At the very back, a second door, smaller. I don't touch it. Not tonight.",{v:"How do you feel, down here?"}],c:[["Safe","cellarfelt",s=>s.cf=1],["Closed in","cellarfelt",s=>s.cf=2],["Curious","cellarfelt",s=>s.cf=3]]},
 cellarfelt:{art:'garden',t:s=>[["Safe. I sit on the bottom step a while. The hill holds me the way it holds the jars: without trying, all the way round.","That's all right. I climb back up into the open air and stand there breathing it. The hill doesn't mind. It will keep everything until I'm ready, me included.","I lift the lid of one jar and smell it. Peaches, and something like cloves. Summer, from some summer I wasn't here for. Someone put the light of it in a jar for a night like this."][s.cf-1]],c:[back()]},

 /* ---- archery range and the stag ---- */
 range:{art:'range',where:'The range',t:["At the edge of the north field, straw bales with faded rings. On a post, a bow and a quiver of arrows. The ground in front of the post is worn bare, the shape of someone standing.",{v:"Do you pick it up?"}],c:[["Pick it up and shoot","shoot1",way('try')],["Stand where they stood, and look first","rangewatch",way('watch')],["Leave it hanging","rangestag"]]},
 rangewatch:{art:'range',t:["I stand in the worn place. The grass leans one way: the wind. The near bale is pocked all over its middle. The far one has only a few holes, low.","Thousands of arrows, I think, shot slowly enough to notice what each one taught."],c:[["Take down the bow","shoot1"]]},
 shoot1:{art:'range',held:1,fx:s=>s.bow=1,t:["I nock an arrow, draw, and let go. The string slaps my forearm. The arrow skips through the grass, well short.",{v:"A miss is information. What do you want to do with it?"}],c:[["Again, harder","shootfast",way('try')],["Breathe, and again","shootslow",way('feel')],["Sit with the miss a while","shootslow",both(way('sit'),s=>s.satMiss=1)]]},
 shootfast:{art:'range',held:1,t:["{fast}I draw harder and loose faster.{/fast} The arrow goes wide and high and vanishes into the dusk.","I notice my jaw is clenched. I notice I'm trying to win something."],c:[["Breathe, and again","shootslow",way('try')]]},
 shootslow:{art:'range',held:1,t:s=>[s.satMiss?"I sit in the grass and look at where the arrow fell. It tells me about my feet, my breath, the way I snatched at the end.":"I let the breath go out of me before I draw.","Breath, stance, draw, anchor. The release comes out of all of it, almost on its own. The arrow lands in the straw, outside the rings. The next one, closer.","{slow}Then the field goes very still.{/slow}"],c:[["Look up","rangestag"],["Keep shooting until it's boring","practice",way('try')]]},
 rangestag:{art:'range',stag:1,held:0,fx:s=>s.stagSeen=1,t:s=>[s.bow?"At the far end of the field, something pale. The stag, close enough. An arrow is still in my hand.":"As I turn from the post, something pale at the far end of the field. The stag. Close enough that, with a bow, I could try.",{v:s.bow?"An arrow in your hand. A life at the end of the field. What is in you right now?":"It has seen you. What do you feel?"}],c:s=>s.bow?[["Nock the arrow","stagdraw"],["I don't feel ready","stagnotready"],["Just stay","stagstay",s=>s.need='stay']]:[["I wouldn't be ready, even with a bow","stagnotready"],["Just stay","stagstay",s=>s.need='stay']]},
 stagdraw:{art:'range',stag:1,held:1,t:["I draw.","The stag lifts its head and looks straight at me, down the whole length of the arrow.","My arms are shaking. So is this line.",{v:"If it falls, what then?"}],c:s=>(s.butch?[["I know what comes after. Release.","stagtake"]]:[["I... don't know","stagnotready"]]).concat([["Lower the bow","stagstay",s=>s.need='stay']])},
 stagtake:{art:'range',fx:s=>s.stag='taken',t:["I let it go. It is clean. The stag takes three steps and kneels in the grass as if it had decided to, and lies down.","I walk to it. It is warm, and very large, and the field is so quiet I can hear the creek. I put my hand on its neck and leave it there. {note:thank you}","Then I do what the shed taught me, slowly, and carry it there, and hang it where the cool air moves.",{v:"Life and death are not opposites. They feed one another."}],c:[back("Walk back to the yard, slowly")]},
 stagnotready:{art:'range',stag:1,t:["Honest. I lower my hand. The stag doesn't move.","A breeze crosses the field between us and bends every grass the same way, as if the field breathed out.",{v:"What would it take?"}],c:[["Knowing what comes after","stagstay",s=>s.need='after'],["Steadier hands","stagstay",s=>s.need='hands'],["I don't want to","stagstay",s=>s.need='stay']]},
 stagstay:{art:'range',stag:1,fx:s=>{if(s.stag!='taken')s.stag='stayed'},t:s=>[{after:"If it fell, it would be meat and hide and a long night's work, and I would not know where to begin. There is a cool shed by the barn with the tools hung in order. It teaches that.",hands:"Thousands of arrows. One at a time, slowly. The bales will be here tomorrow.",stay:"I stay. I let my hands be empty."}[s.need],"The stag grazes, closer than seems possible, then lifts its head once more and walks into the trees.",{v:"It knows the shape of you standing still now. That is how meeting begins."}],c:s=>(s.need=='after'&&!s.done.includes('butch')?[["Go to the butchery shed","butch",s=>s.visits++]]:[]).concat([back()])},

 /* ---- butchery ---- */
 butch:{art:'butch',where:'The butchery shed',t:s=>["A cool shed beside the barn, its walls half screen. A beam with a pulley and a steel gambrel. Knives on a rail, in order. A scrubbed table. A barrel of salt.","Words are burned into the door frame: Death is not avoidable at any scale.",{v:"Why have you come here?"}],c:s=>[["To learn to feed myself","butchways",s=>s.bw=1]].concat(s.stagSeen?[["Because of the stag","butchways",s=>s.bw=2]]:[]).concat([["I'm not sure. It frightens me","butchways",s=>s.bw=3]])},
 butchways:{art:'butch',t:s=>[["That is reason enough to stand here.","The stag. Of course. This place holds the other half of that question.","Fear, then. Maybe that means I'm taking it seriously."][s.bw-1],"There is no animal here tonight. Only the tools, the cold, and the order they hang in.",{v:"There is more than one way into this. Which is yours?"}],c:[["Look at each thing, slowly","bwatch",way('watch')],["Close my eyes and feel it through","bfeel",way('feel')],["Ask the room","bask",way('ask')]]},
 bwatch:{art:'butch',t:["I look at each thing in turn. The gambrel, for hanging by the hind legs, right after, so it bleeds out fully. A small curved knife, for opening without cutting the gut. A skinning knife, worn thin. A saw and a cleaver, for breaking it down along its joints.","The walls are screen so the cold can move through. Everything in here is about keeping it cool."],c:[["Stay a little longer","bcool"]]},
 bfeel:{art:'butch',t:["I close my eyes and imagine it: the weight of it on the hook. The warmth leaving. My hands opening it carefully, not cutting the gut. The hide coming away. The body coming apart at its joints, where it was always meant to.","I open my eyes. My hands are steady. I didn't expect that.","Pinned under the whetstone, on the back of the knife list, in a quick slanting hand:",{l:"My hands shook. I didn't try to stop them. How good it is to feel anything at all."}],c:[["Stay a little longer","bcool"]]},
 bask:{art:'butch',t:["I ask, out loud, how it's done. The room says nothing. But on the beam, in the same burned letters, I notice:",{l:"Bleed it. Open it without cutting the gut. Skin it soon. Keep it cool."},"And under that, smaller: The first time, work with an experienced hand."],c:[["Stay a little longer","bcool"]]},
 bcool:{art:'butch',fx:s=>s.butch=1,t:["I lay my hand flat on the table. Cold, and scrubbed pale, the way I'd wash a face.","Skin, gut, break it down, keep it cool. That's the whole of it, and none of it, until my hands have done it.","Below forty degrees, as fast as you can, the cold seems to say.",{v:"Your breath shows in here. What is in your chest?"}],c:[["Heavy","bfelt",s=>s.bft=1],["Ready, I think","bfelt",s=>s.bft=2],["Grateful, strangely","bfelt",s=>s.bft=3]]},
 bfelt:{art:'butch',t:s=>[["Let it be heavy. It is.","Maybe. The stag will have its own opinion.","Gratitude seems to be what this room was built from."][s.bft-1]],c:[["Stay with the cold a moment","bcircle",way('sit')],back()]},

 /* ---- nightfall ---- */
 end:{art:'end',where:'Nightfall',t:s=>{const o=endText(s);o.splice(1,0,...HS.nightLines(s));return o},c:[["The land","end2",s=>s.who='land'],["The animals","end2",s=>s.who='animals'],["The house","end2",s=>s.who='house']]},
 end2:{art:'end',t:s=>[{land:"The land, then. It taught by being exactly what it is: slope, water, cold, patience. It never once raised its voice.",animals:"The animals, then. A gold eye at the pail. Something pale at the field's edge. They taught by not pretending anything.",house:"The house, then. It taught the way an open door teaches: by being there when I came."}[s.who]||"","Or maybe it was the hands that came before mine, still in everything they built: the cairns, the gate, the order of the knives. Or maybe it was me, remembering something I had always known.",(s.lamp||s.stove?"I go in to the warm house":"I lie down by the house wall, wrapped in the wool blanket")+" and listen to the land breathe. {slow}The pen is getting heavy.{/slow}",s.stag=='taken'?"Just before sleep, at the far edge of the field: something pale. Another one, or the same. It doesn't seem to matter to it.":"Just before sleep, at the far edge of the field: something pale, watching the house. Then not.",{v:"Let go, and go in."}],c:s=>(s.marks||[]).length>=2?[["Look at the house wall","endmarks"],["Sleep","chapter"]]:[["Sleep","chapter"]]},
 chapter:{art:'chapter',where:'',t:s=>{const nx=HS.nextChapter('ch1');return ["{slow}The stars wheel slowly over the grass roof.{/slow} Inside, someone is asleep who wasn't here yesterday. The journal lies open beside them, the last word trailing off the line.","Chapter One ends here.",{v:nx?nx.title+".":"Chapter Two: coming."}]},
   c:s=>{const nx=HS.nextChapter('ch1');return nx?[["Wake",nx.start,HS.enterChapter(nx.id)],["Start over","start",s=>reset()]]:[["Start over","start",s=>reset()]]}},

 /* ---- put it down: the homestead notices the screen ---- */
 pause:{art:'same',t:s=>[s.pauses>1?"The wind moves through the grass, and for a moment I am aware of my own hands, and what is in them.":"I stop writing. Something in the yard goes quiet, the way a room does when someone is about to speak. I have the oddest feeling someone is reading over my shoulder.",{v:"You're holding a screen right now. Somewhere near you there is real air, real ground, real water. Want to go and touch some?"}],c:s=>[["Yes, I'm going","away"],["What could I do?","ideas"],["Not yet",s.resume]]},
 ideas:{art:'same',t:["Something small. Something real.",{v:"Which one calls to you?"}],c:s=>{const o=[];if(s.lit)o.push(["Light a candle and sit with it","card",s=>s.card=0]);if(s.water||s.done.includes('water'))o.push(["Go outside and find moving water","card",s=>s.card=1]);if(s.milk||s.garden||s.stove)o.push(["Cook something slowly","card",s=>s.card=2]);if(s.stagSeen||s.milk)o.push(["Go out and notice an animal","card",s=>s.card=3]);o.push(["Walk a while without your phone","card",s=>s.card=4]);return o.slice(-3)}},
 card:{art:'chapter',where:'',t:s=>[{l:["Light a candle. Sit with it. Nothing else needs doing.","Go outside and find moving water: a creek, a gutter after rain, a tap left running into your hand. Listen to it.","Cook something slowly. Stay with it while it cooks.","Go out and notice an animal. A bird, a dog, an ant. Watch it until it forgets you.","Walk a while without your phone. Let your feet choose."][s.card]},"Take it with you."],c:[["Go","away"]]},
 away:{art:'chapter',where:'',t:[{v:"Go. The homestead will keep."}],c:s=>[["I'm back",s.resume]]}
}});
HS.register({id:'ch1',skilled:['matches','drillslow','milkgood','potatoes2','creekfelt','shootslow','bcool','stovelit','gateleave'],
 quiet:['pause','ideas','card','away','end','end2','chapter','start','wait','door','road','look','gate','gatewait'],
 places:[['The fire circle','fire'],['The barn','barn'],['The water','water'],['The house','house'],['The range in the north field','range'],['The garden and the root cellar','garden'],['The butchery shed','butch']]});
function yardText(s){
  const extra=HS.hookLines('yardText',s);
  if(s.visits==0)return ["Dusk, the first day.","I stand in the yard. Packed earth, a path worn pale between the buildings, a smell of hay and smoke and cold water.","Nothing moves, but I feel watched, not unkindly. As if the land itself has been expecting me.",...extra,{v:"Where do you want to go?"}];
  const sky=["The sky has turned a deeper blue.","The first stars are out over the barn.","The ridges have gone dark. Only the far edge of the sky still holds a little light.","Night has nearly come. The land is waiting, patient as ever.","Night. The stars are thick, and the cold comes up out of the ground."][Math.min(s.visits-1,4)];
  const o=[sky+(s.lit?" My fire is a small gold eye in the dark.":"")+(s.lamp?" The house window glows.":"")+(!s.stag&&!s.stagSeen?" At the far edge of the field, something pale watches, then isn't there.":"")];
  const w=topWay(s);if((s.visits==2||s.visits==4)&&w&&s.ways[w]>=2)o.push({v:WAYS[w]});
  o.push(...extra,{v:s.visits>=3?"Go on, or let the night come?":"Where next?"});return o;
}
/* Places other files add (the hen house, the woods, below the garden) come after ch1's seven in PLACES.
   From the second visit on, one of them, rotating, takes the second slot, so they are found early, not last. */
const CH1P=['fire','barn','water','house','range','garden','butch'];
function yardChoices(s){
  const ext=HS.yardExtra(s),dup=p=>ext.some(x=>x[1]==p[1]);
  const pl=PLACES.filter(([_,k,w])=>!s.done.includes(k)&&(!w||w(s))).map(([l,k])=>[l,k]).filter(p=>!dup(p));
  let left=ext.concat(pl);const late=pl.filter(p=>!CH1P.includes(p[1]));
  /* late in the evening only two slots show: alternate so the first places are not crowded out entirely */
  if((s.visits||0)>=1&&late.length&&!(s.visits>=3&&ext.length&&s.visits%2==0)){const p=late[(s.visits-1)%late.length];left=left.filter(x=>x!==p);left.splice(Math.min(1,left.length),0,p)}
  if(!left.length)return [["Let the night come","end"]];
  return s.visits>=3?left.slice(0,2).concat([["Let the night come","end"]]):left.slice(0,3);
}
function endText(s){
  const did=[s.lit?(s.how=='drill'?"My fire, made with my own hands, has burned down to a red heart.":"My fire has burned down to a red heart."):"",s.milk?"A jar of milk is cooling in the trough.":"",s.lamp?"Lamplight in the house window.":"",s.letterOpen?"The letter is folded in my pocket.":s.letter?"The letter is still on the table, unopened.":"",s.garden?"Potatoes resting in the dark.":"",s.water?"My hand still remembers the cold of the creek.":"",s.stag=='taken'?"In the cool shed, the stag hangs where the air moves.":s.stag=='stayed'?"Somewhere in the trees, the stag.":""].filter(Boolean).join(" ");
  const L={watch:"I watched before I moved. The land noticed.",try:"I tried, and missed, and tried again. Nothing here held it against me.",ask:"I asked: the goat, the room, the house. Things answered in their own way.",sit:"I sat with things until they came closer.",feel:"I felt my way, hands first."};
  const w=topWay(s);
  return ["Night comes all the way down. "+did,"I came here with nothing. I still don't know what happened to the world out there. But my hands know a few things tonight they didn't know this morning, and they are tired in a good way.",w?L[w]:"I wandered, and that is a way too.",{v:"Who taught you today?"}];
}


/* ================= going deeper: the second layer of each place ================= */
HS.register({id:'ch1',quiet:['lookdown','endmarks']});
HS.register({id:'ch1',nodes:{
 /* ---- the road ---- */
 lookdown:{art:'road',t:["I lie down on the road. It still holds a little of the day's warmth.","At first I am a person looking up at the sky. After a while that gets harder to say. {drift}There is the sky, and the looking,{/drift} and no clear place where one stops and the other begins.","A cricket somewhere near my ear. I let it be the only thing happening."],c:[["Get up and follow the cairns","gate"]]},

 /* ---- fire ---- */
 drillaway:{art:'fire',fx:s=>s.rested=1,t:["I set the stalk down and walk to the edge of the light. My palms throb. Part of me wants to go back and spin until it gives in.","I don't. I watch the ridges go from violet to grey. A bat, then another.","Somewhere in that walk, the thing I was fighting stops being the stalk and turns out to have been me.",{v:"Letting go is not the same as giving up."}],c:[["Come back to it","drillslow",way('feel')]]},
 firefeed:{art:'fire',t:["Small things first. A stick no thicker than a finger, laid where the flame can reach it but not so close it smothers. The fire wants air as much as wood.","I wait for each one to catch before I offer the next.","After a while I can't say whether my hand is feeding the fire, or the fire is drawing the wood out of my hand.",{v:"Who is tending whom?"}],c:[["Sit and let it burn down a little","firesit"],back()]},
 firestars:{art:'fire',t:["I stay. The smoke climbs and thins and becomes sky. The stars come out in the order they always do, though I have never once watched them do it.","{drift}For a while there is no one sitting by the fire. There is sitting, and fire, and night, all happening at once.{/drift}","Then my foot goes to sleep, and I am back, laughing a little, alone with a fire and very much not alone."],c:[back()]},
 firegaze:{art:'fire',hid:1,t:["I look into the coals until the looking goes quiet.","They breathe: bright, dim, bright. Not in time with me, and then, somehow, in time with me.","The heat on my face. The cold on my back. Nothing in between that needs a name.",{v:"Fire only ever does one thing. It does it completely."}],c:[["Come back to myself","@from"]]},

 /* ---- barn ---- */
 milkfear:{art:'barn',t:["I stop. I look at my hands. They are stiff, held a little away from her, ready to pull back.","She can feel that. Of course she can. A stressed goat won't let her milk down, and a frightened hand is a stressed hand.","I let the fear be there. I don't argue with it. I just stop gripping it, the way I would set down something heavy.","My hands warm. They close around her again, softer, and this time they feel like hands that live here."],c:[["Begin again","milkgood"]]},
 barnstay:{art:'barn',t:["I stay on the stool with my shoulder against her side. Her breathing is slow and deep. After a while, so is mine.","I couldn't say which of us settled first.",{e:"Morning and evening, same time, same routine. Squeeze, don't pull, until the udder is soft. Strain into clean glass and chill it right away: fresh 7-10 days."},"She will remember me tomorrow, at this hour. That is how it starts: not with skill, with keeping time together."],c:[back()]},
 goateye:{art:'barn',hid:1,t:["I crouch until my face is level with hers. Her eye is gold, the pupil a long dark bar laid sideways.","In it, very small, I see the lantern, and the barn door, and a person crouching. It takes a moment to understand the person is me.","She chews. She blinks. We are both, for a moment, the same quiet thing looking at itself from two sides.",{v:"Who is being looked at?"}],c:[["Stand up slowly","@from"]]},

 /* ---- water ---- */
 drinksmell:{art:'water',t:["I cup a little and bring it to my face. It smells of mud and green and something sweet underneath. Clean, maybe. Maybe not.",{e:"Water from an untreated source isn't drinking water just because it came up clean. For drinking, filter first, then boil."},"I let it run back through my fingers. I am thirsty, and I am also, I notice, patient. That is new.","In the last of the water in my palm, a star. I am holding a piece of the sky, and it doesn't weigh anything."],c:[["Follow the ditch uphill","ditch",way('watch')],["Go back to the yard","yard",s=>s.visits++]]},
 pondsky:{art:'water',hid:1,t:["I kneel at the edge and look down. The sky is in the pond, every star, and the dark shape of a head and shoulders among them.","A frog plops in. {drift}The stars shiver, and the head and shoulders shiver with them,{/drift} and for a moment I am made of the same water as everything else in there.","Then it stills, and I am me again. Mostly."],c:[["Sit back on the bank","@from"]]},
 ditchread:{art:'ditch',t:["I walk the ditch slowly, looking at nothing in particular, which turns out to be the way to see.",{e:"Willows, cattails and sedges mark wet ground. Weeds are a map: curly dock for compacted, iron-rich soil; dandelion for ground it's opening up. Watch a year before doing anything permanent."},"Someone cut a board into the bank, here and there, to slow the water so it would sink in instead of running off. Small, patient work.",{l:"Observation is the highest skill on a homestead."},"It is carved, very small, into the frame of the headgate. I would never have seen it if I had been hurrying."],c:[["Go on to the creek","creek"]]},
 creekup:{art:'creek',t:["I climb a little way, hand on the cold stones, following the noise up toward its beginning.","But where does it begin? Snow up high. Before that, cloud. Before that, some sea I have never seen, and rain, and the breath of every tree on these slopes.","I try to find the beginning of the creek and can't. I try it on myself, and can't find that either.",{v:"Moving water does not keep anything. That is why it stays clean."}],c:[back("Walk back down to the yard")]},

 /* ---- house ---- */
 housewalk:{art:'house',t:["I walk all the way around it before I go in. The walls are thick and soft-cornered, the colour of the ground they came out of, with straw showing here and there like hair.",{e:"Cob: about 1 part clay soil to 3-4 parts sharp sand, straw at 15-20%, until a twisted rope of it holds. Layers no more than 12 inches high, each drying 1-3 days. Foundation at least 6 inches above grade."},"Whoever built it took their time. I can see where each layer was set and left to dry before the next.","On the sill of the low back window, a glass jar of muddy water, left standing. Someone's question, still settling.",{v:"A house that is made slowly knows how to wait."}],c:s=>[["Knock","knock",way('ask')],["Go in","housein"]].concat((s.been||[]).includes('deep_jr0')?[]:[["Look into the jar","deep_jr0",both(way('watch'),s=>s.zo=[220,500])]])},
 housewindow:{art:'inside',hid:1,t:["I stand at the window. The yard is out there, and so is the room behind me, laid over it like a second picture on the glass.","My own face is in it, faint. Through my face, the fire ring, the barn, the far edge of the field.","I am the window and the yard is showing through me. Nothing about that feels strange. It feels like something I had forgotten I knew."],c:[["Turn back to the room","@from"]]},

 /* ---- garden ---- */
 cure:{art:'garden',fx:s=>s.cured=1,t:["I don't carry them straight down. I lay them out in a single layer under the lean-to by the cellar, somewhere warm and dark, and cover them loosely with a sack.",{e:"Brush off loose soil gently. Don't wash. Somewhere warm (65-75°F), humid and dark for 10-14 days. Then cool (38-45°F), dark, humid storage. Cured, they hold 6 months easily. Check monthly and pull any soft ones."},"It feels wrong, at first, to do nothing with them. Then it feels like the work.",{v:"Some things are finished by being left alone."}],c:[["Then go and see the cellar","cellar"]]},

 /* ---- range ---- */
 practice:{art:'range',held:1,t:["Another arrow. Another. I walk to the bale and pull them out and walk back. The walking is part of it.","By the twentieth I have stopped trying to be good at it. By the thirtieth I have stopped thinking about it at all. Something else is shooting. Something quieter.",{e:"20-30 arrows a day at varying distances builds the form. Breath, stance, draw, anchor, focus: the release comes from all of it. A miss is information."},"I lower the bow. My arms are tired in a way that feels earned."],c:[["Look up","rangestag"]]},
 worn:{art:'range',hid:1,t:["I stand in the bare place, exactly. My feet fit it, more or less.","How many evenings did someone stand here? How many arrows before the ground gave up its grass to them?","I draw an empty bow, just to feel it. For a moment it isn't clear whose arms these are, mine or theirs or no one's, only arms, and a field, and the pull."],c:[["Step out of the worn place","@from"]]},

 /* ---- butchery ---- */
 bcircle:{art:'butch',t:["I stand in the cold and let it into me. My breath shows.","The stag eats the grass. The grass grows out of what falls and rots. Someone eats the stag. Someone, one day, feeds the grass.",{e:"Only what you'll use, only a clean shot. A deer gives 50-80 lbs of lean meat."},"Folded into the apron on its hook:",{l:"I cried at the table. Amiya said, \"That's the circle.\" She was three. I'm still catching up to her."},"I can't find the place where the circle starts. I can't find a place outside it to stand and watch it from, either."],c:[back()]},

 /* ---- nightfall: the thread ---- */
 endmarks:{art:'end',t:s=>{const P=["There is no me,","there is no you,","what are we to do,","but see right through?"],m=(s.marks||[]).slice().sort();
   const o=["I go to the house wall. In the starlight, around the doorframe, scratched so small I have to put my face to it, the same little cairn I found today in other places. "+(m.length==4?"All of them.":"Some of them.")];
   if(m.length==4)o.push("The pieces I carried in my pocket all day are one line. I read it all the way through, slowly:",{l:P.join(" ")},"Someone stood here and scratched it, and someone before them stacked the cairns, and now me. For a moment I can't find the line between any of us.",{v:"Let go, and go in."});
   else o.push(...m.map(i=>({l:P[i]})),"The rest is out there somewhere, scratched small where hands rest. The land will keep it until I come back.",{v:"Nothing here is hidden. It is only waiting to be noticed."});
   return o},c:[["Sleep","chapter"]]}
}});

/* ================= the picture: things you can touch =================
 at:[x,y,rx,ry] in scene units (1600 x 900). t shows in the text area; t2 on a second touch.
 snd plays a sound; mark is a piece of the thread; opens adds a choice to a hidden node. */
const notLit=s=>!s.lit;
HS.register({id:'ch1',hotspots:{
 black:[
  {id:'light',label:'The point of light',at:[800,500,90,90],t:(s,n)=>n.k=='door'?"Through the door, a few stars. I had forgotten they were always there, behind the glow.":n.k=='wait'?"The smoke has a direction. So does the dark, it turns out.":"A pinprick of light, or the memory of one. I can't tell if it's out there or behind my eyes.",snd:'tick'},
  {id:'hands',label:'Your hands',at:[470,740,150,110],t:["I hold my hands up in front of my face and can't see them. I can feel them, though. Warm. Mine. That is something to start from."],t2:"Still there.",snd:['cloth_1',{v:.08}]},
  {id:'quiet',label:'The silence',at:[1190,300,170,130],t:[{v:"Underneath the noise, this was here the whole time."}]}
 ],
 road:[
  {id:'cairn',label:'The nearest cairn',at:[880,790,110,120],mark:0,snd:['step_stone_1',{v:.12,rate:.7}],t:["I crouch by the nearest cairn. Five stones, smallest on top, balanced so well they have outlasted whoever stacked them.","On the top stone, scratched very small, a tiny drawing of a cairn. And beside it, words:",{l:"There is no me,"},"That's all. As if the rest were somewhere else."],t2:[{l:"There is no me,"},"The rest is somewhere else. I have a feeling I'll know it when I see it."]},
  {id:'river',label:'The river of stars',at:[640,250,240,110],t:["The pale river runs from one horizon to the other. Every bit of that haze is stars too far apart to tell from each other.","From here, they look like one thing. Maybe from there, so do I."]},
  {id:'glow',label:'The far light',at:[806,596,70,60],t:"A small warm light where the road meets the ridge. Fire, maybe. It doesn't move. It's waiting, the way a lit window waits.",snd:['soft_1',{v:.06}]},
  {id:'grass',label:'The grass by the road',at:[300,800,160,90],t:["My feet in the grass at the road's edge. It's wet. I hadn't noticed I was walking until now.",{v:"Every hundred steps, someone thought of you."}],snd:'steps'}
 ],
 gate:[
  {id:'beam',label:'The carved beam',at:[800,418,260,50],t:["The letters are worn so smooth they are more feeling than shape. I run my fingers along them.",{l:"Let go, and go in."},"Not one or the other. Both, in that order."]},
  {id:'post',label:'The gatepost',at:[317,640,60,170],t:"Rubbed pale at hand height, where someone leaned, morning after morning, looking at the same view. I lean there too. It fits.",snd:['creak_1',{v:.06,rate:.6}]},
  {id:'house',label:'The far house',at:[660,480,120,70],t:"A low round house with grass on the roof. From here it looks less like a building and more like the hill decided to make a room."},
  {id:'barn',label:'The far barn',at:[985,470,100,80],t:"The barn sits dark red against the ridge. From somewhere inside it, the faintest bleat.",snd:['goat_3',{v:.05,lp:1200,w:.6}]},
  {id:'fly',label:'The fireflies',at:[820,760,220,90],t:["Small lights rise out of the grass, one, then many. Each blinks on its own time. Together they look like the field is breathing."]}
 ],
 yard:[
  {id:'window',label:'The house window',at:[217,500,90,80],t:s=>s.marks&&s.marks.length>=2&&s.visits>=3?"The house wall catches the starlight in odd small places, as if something is scratched there. It can wait for full dark.":s.lamp?"The window glows. I lit that. It looks different from out here, like someone is home.":"The window is dark. It looks less empty than unlit, the way a closed eye does."},
  {id:'lantern',label:'The barn lantern',at:[1225,470,90,90],t:"A line of lantern light under the barn door. Inside, something shifts its weight and sighs.",snd:['goat_1',{v:.05,lp:1400,w:.6}]},
  {id:'pond',label:'The pond',at:[430,790,250,60],t:"The pond has the sky in it. When the wind moves, it lets go of the sky for a moment, then takes it back.",snd:['plop_2',{v:.07,w:.5}]},
  {id:'ring',label:'The fire ring',at:[860,690,110,60],t:s=>s.lit?"My fire. From across the yard it is the brightest thing for miles, and it is very small.":"The stone ring, cold, waiting. Someone swept it clean for me."},
  {id:'pale',label:'Something pale at the field edge',when:s=>s.visits>=1&&!s.stag,at:[1480,520,80,80],t:["I look straight at it, and it isn't there. I look slightly to the side, and there it is.",{v:"Some things are only seen sideways."}],snd:'bugle'},
  {id:'sky',label:'The sky over the ridge',at:[700,200,260,110],t:s=>s.visits>=3?"So many stars now that the dark between them looks like the unusual part.":"The sky is changing colour so slowly I can only see it if I look away and back."}
 ],
 fire:[
  {id:'tinder',label:'The basket of tinder',when:notLit,at:[430,735,110,60],t:["Dry grass, twisted into a loose nest. In its heart, a fistful of cattail fluff, pale as smoke.",{e:"Dried cattail fluff is the classic tinder, wherever there's standing water. Keep it dry. The bundle: dry grass twisted into a nest, cattail fluff at the heart."}],snd:['cloth_1',{v:.1}]},
  {id:'drill',label:'The spindle and hearth board',when:notLit,at:[620,740,90,90],t:["A straight dry stalk and a flat board with a notch cut at its edge, the wood around it scorched dark from other evenings.",{e:"Mullein stalk for the spindle, cottonwood for the board. Soft, dry, dead wood: it dents under a thumbnail without crumbling. Not pine, fir or spruce: they glaze with pitch. Plan on a month of attempts before it comes easily."}],snd:['wood_light_1',{v:.1}]},
  {id:'plank',label:'The plank over the woodpile',when:notLit,at:[440,690,120,50],t:["A plank over the woodpile, with words cut into it:",{l:"The most productive thing you can do in winter is rest."},{e:"Dry wood, never green, never treated. Green wood wants 1-2 years. Hardwood burns hotter and longer."}],snd:['wood_knock_2',{v:.08}]},
  {id:'stone',label:'A stone in the ring',at:[1006,800,80,50],t:["One stone in the ring has words scratched into it, worn almost smooth by the heat of a thousand fires:",{l:"It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is no one)."}],snd:['step_stone_2',{v:.1,rate:.8}]},
  {id:'flame',label:'The flames',when:s=>s.lit,at:[800,640,150,140],t:["The flames never take the same shape twice. I keep trying to see one clearly, and it is already another.",{v:"Look, without needing to keep anything."}],opens:["Keep looking into it","firegaze"],snd:['fire_catch_2',{v:.08}]},
  {id:'ash',label:'The cold ashes',when:notLit,at:[800,765,90,40],t:"Old ash in the middle of the ring, fine as flour. Someone else's fires, a long line of them. Mine would be the newest, not the last."},
  {id:'trees',label:'The dark trees',at:[250,480,200,140],t:"In the trees, something asks a soft question. Then asks it again, as if my answer was not quite right yet.",snd:'owl'}
 ],
 barn:[
  {id:'lantern',label:'The lantern',at:[1180,250,70,80],t:["The flame stands perfectly still inside the glass. Nobody I can see lit it. The wick is trimmed, the glass wiped.",{v:"Somebody always lit it before you came. Someday, you light it for someone."}],snd:'tick'},
  {id:'eye',label:"The goat's eye",at:[848,505,70,60],t:"Her eye is gold, the pupil a bar laid sideways. She is watching me watch her.",t2:"She blinks, slowly. I blink back.",opens:["Look back at her","goateye"],snd:['goat_5',{v:.1,rate:.95}]},
  {id:'pail',label:'The pail',at:[895,745,70,70],t:["The pail is scrubbed so clean it gives back the lantern.",{l:"Cleanliness is the practice that makes raw milk safe."},"Scratched on the handle, in the same careful letters as everything else here."],snd:['pail_1',{v:.12}]},
  {id:'hay',label:'The hay',at:[1450,560,140,80],t:["Sweet dry hay, piled high on a dry floor under a sound roof.",{e:"A goat must never get wet: three solid walls, a roof, a dry floor. Close every gate behind you."}],snd:['soft_1',{v:.1}]},
  {id:'nest',label:"The swallow's nest",at:[330,90,70,50],t:["A cup of mud under the beam, each pellet carried here in a beak. Something inside it shifts.","When the swallow startled earlier, the goat's whole body tightened. Nothing in here happens to only one of them."],snd:'swallow_1'},
  {id:'beam',label:'The beam',at:[560,40,80,40],mark:1,t:["High on the beam, where I'd only see it looking up from the stool, a tiny scratched cairn. Beside it:",{l:"there is no you,"},"The same hand as the one on the road. Or a hand that learned from it."],t2:[{l:"there is no you,"},"It reads like the second line of something."]}
 ],
 water:[
  {id:'cattail',label:'The cattails',at:[200,690,170,140],t:["Cattails, brown heads bursting into fluff at the top.",{e:"Shoots, pollen and roots are food; the leaves weave. Dried, the fluff is the classic tinder."},"One plant, and it feeds me, keeps me warm and holds the bank together. It doesn't seem proud of it."],snd:['soft_1',{v:.08}]},
  {id:'sky',label:'The sky in the water',at:[800,640,200,60],t:"The whole sky lies flat on the pond, so still I could believe I'd fall up into it.",opens:["Kneel and look down","pondsky"]},
  {id:'frogs',label:'The frogs',at:[620,740,140,70],t:["The frogs stop when I move. I hold still. One by one they start again, a little closer each time.",{v:"Stillness is an invitation."}],snd:'frog'},
  {id:'stag',label:'The stag',when:(s,n)=>n.stag,at:[1170,520,110,110],t:"Its breath shows, a small cloud, gone. Then another. Without meaning to, I have started breathing at the same pace.",snd:'breath'},
  {id:'reeds',label:'The far reeds',at:[1420,700,160,120],t:"Something tall and grey lifts off the far shore and rows away into the dark, slow as a thought.",snd:['heron_1',{v:.08,w:.6}]}
 ],
 ditch:[
  {id:'wheel',label:'The headgate wheel',at:[800,480,70,70],t:["The wheel is worn bright where hands turned it.",{e:"Ditch water, when it runs, is the cheapest water there is, and rich in silt. 16-20 inches of precipitation a year: about half what a vegetable garden needs."},{l:"It's not the amount of inches you've got, it's how you use them."}],snd:['creak_1',{v:.06,rate:.5}]},
  {id:'water',label:'The moving water',at:[800,800,150,80],t:"The water bends around a stone without arguing with it. It isn't weaker for going around. It gets where it's going.",snd:['plop_3',{v:.08}]},
  {id:'willow',label:'The willows',at:[300,470,200,120],t:"Willows crowd where the ground stays wet. They're a sign as plain as a painted one, if I can read it: water lives here, even when I can't see it."},
  {id:'reeds',label:'The cattails by the ditch',at:[500,760,120,120],t:"Cattails here too, following the water. They went where it went. So did I.",snd:['soft_1',{v:.07}]}
 ],
 creek:[
  {id:'stone',label:'A flat stone in the shallows',at:[1020,822,95,45],mark:2,t:["A flat stone at the edge of the current, dry on top. Scratched into it, the little cairn again, and:",{l:"what are we to do,"},"The creek runs past it, saying the same thing over and over in a language without words."],t2:[{l:"what are we to do,"},"A question, or the middle of one."],snd:['splash_2',{v:.06}]},
  {id:'cold',label:'The cold water',at:[760,700,140,80],t:"I put my hand in again. The ache comes fast, then something under the ache: I can feel exactly where my hand ends. Then, oddly, I can't.",snd:['splash_1',{v:.08,rate:.9}]},
  {id:'spruce',label:'The spruce',at:[150,640,140,180],t:"The wind comes down the valley through the spruce, a long hush that starts far away and passes right through me.",snd:['loop_wind_1',{v:.08}]},
  {id:'snow',label:'The high country',at:[800,360,260,90],t:"Up there, where the ridges go dark, is where this water was snow. Drink from it later, and it will be me."}
 ],
 house:[
  {id:'wall',label:'The cob wall',at:[480,600,150,90],t:["The wall is earth, sand and straw, smoothed by hand. I can see finger marks in it, set there years ago.",{l:"A perfect cob wall on a poor foundation will fail."},"Scratched near the bottom, at the level of the stone it stands on."],snd:['crumble_1',{v:.05}]},
  {id:'roof',label:'The grass roof',at:[780,240,300,90],t:["Grass grows on the roof, and yarrow, and something low and succulent.",{e:"Heavy: 4 inches of wet growing medium adds 25-40 lbs per square foot. The roof must carry it. Waterproofing first."}]},
  {id:'door',label:'The door',at:[1070,545,90,130],t:s=>s.doorOpen?"The door stands open. Warm air leans out of it, as if the house were breathing out.":"Heavy wood, iron studs, a handle polished by hands. I have the feeling it is listening.",snd:['wood_knock_2',{v:.08}]},
  {id:'chimney',label:'The chimney',at:[1127,237,60,80],t:s=>s.stove?"Smoke rising from the chimney: my fire, inside, telling the whole valley someone is home.":"A cold chimney. The first smoke from it will be mine."}
 ],
 inside:[
  {id:'stove',label:'The stove',at:[270,520,140,150],t:s=>[s.stove?"The iron ticks as it gives up its heat, slowly, the way it was made to.":"Cold cast iron.",{e:"Small dry wood (1-3 inches), burned hot. One 2-3 hour morning fire can warm a well-insulated room all day."},{l:"Don't let the heat leave until it's given you everything it has."}],snd:['iron_open_1',{v:.08}]},
  {id:'woodbox',label:'The woodbox',when:s=>!s.stove,at:[485,640,80,60],t:"The woodbox is full, split small, sorted by size. Someone filled it before I came. I will fill it before I go."},
  {id:'lamp',label:'The lamp',at:[860,560,60,90],t:s=>s.lamp?"The flame stands in its glass, steady. The whole room has arranged itself around it.":"An oil lamp, wick trimmed, glass clean. Waiting, the way everything here waits.",snd:['glass_1',{v:.06}]},
  {id:'letter',label:'The letter',at:[665,630,70,40],t:s=>s.letterOpen?[{l:"When you fail, and you will, it isn't the end of anything. It is how the land talks back."},"I read that line twice."]:"My name, in a hand I don't know. Or almost know.",snd:['paper_1',{v:.1}]},
  {id:'window',label:'The window',at:[1100,365,140,150],t:"The window is dark glass now. In it, the room, faint, and a person standing in it.",opens:["Stand at the window","housewindow"]},
  {id:'table',label:'The long table',when:s=>!!s.stove,at:[790,660,180,40],t:"The table is scrubbed pale, scored with a thousand small knife marks. Bread was cut here, and onions, and letters were written. It holds all of it without remembering any of it.",snd:['wood_knock_1',{v:.06}]}
 ],
 garden:[
  {id:'door',label:'The cellar door',at:[1200,540,110,110],t:["Over the door in the earth, carved into the lintel:",{l:"May we be malleable, malleable with our ideas, our ideals, our beliefs, our bodies, our minds, our relationships."}],snd:['hinge_1',{v:.06}]},
  {id:'moon',label:'The moon',when:s=>(s.visits||0)>=2,at:[1300,170,80,80],t:"The moon is up over the hill. It lights the garden without picking favourites: the squash, the dead vines, me."},
  {id:'squash',label:'The squash',at:[400,760,160,90],t:["Heavy squash in the rows, skins hard as wood.",{e:"Harvest everything before the first killing frost. Cure squash at 80-85°F for 10-14 days: cured, it keeps 4-6 months."}],snd:['wood_knock_1',{v:.06,rate:.7}]},
  {id:'fork',label:'The fork',at:[740,720,70,120],t:"The fork has a smooth dark patch on the handle, the shape of a palm. My palm almost fits it.",snd:['mud_2',{v:.08}]},
  {id:'poles',label:'The leaning poles',when:s=>(s.visits||0)<2,at:[240,500,90,110],t:"Bean poles leaning together, tied at the top. Nothing on them now. Next year, something will climb them that isn't born yet."},
  {id:'soil',label:'The soil',at:[620,850,140,50],t:["I press a hand flat on the soil. It's cooler than the air.",{v:"Underneath you, more lives than there are stars above."}],snd:['mud_1',{v:.08}]}
 ],
 cellar:[
  {id:'lintel',label:'The lintel stone',at:[800,137,110,45],mark:3,t:["On the lintel at the top of the steps, where my head almost touches, the little scratched cairn, and:",{l:"but see right through?"},"Under it, someone has drawn a small eye, open."],t2:[{l:"but see right through?"},"It sounds like the end of something."],snd:['step_stone_3',{v:.08}]},
  {id:'jars',label:'The jars',at:[240,300,170,120],t:["Jars in rows, colours gone soft in the dark.",{e:"A leaking, bulging, moldy or wrong-smelling jar goes out without tasting it."},{l:"if something smells bad... it is bad."}],snd:['jar_1',{v:.08}]},
  {id:'sand',label:'The bin of sand',at:[270,770,150,80],t:["A bin of damp sand. I push my fingers in and find a carrot, cold and crisp.",{e:"Root cellar: 32-50°F and dark. Potatoes 38-40°F. Carrots and beets 32-35°F in damp sand. Squash 50-55°F and dry."}],snd:['crumble_1',{v:.07}]},
  {id:'apples',label:'The far shelf',at:[1360,300,170,120],t:["On the far shelf, by themselves, apples. They smell like a whole autumn.",{e:"Keep apples away from other produce: their ethylene spoils it."}]},
  {id:'drip',label:'The dripping',at:[800,600,120,80],t:"Somewhere a drop falls, and a moment later, another. The cellar keeps time the way the hill does: slowly, and without stopping.",snd:['plop_1',{v:.06,rate:1.5}]}
 ],
 range:[
  {id:'bale',label:'The near bale',at:[560,610,110,80],t:["The near bale is pocked all over its middle, a soft cloud of holes around the centre ring.",{l:"Thousands of arrows, shot slowly enough to notice what each one taught."},"Burned into a board across the top."]},
  {id:'far',label:'The far bale',at:[1000,570,70,50],t:"Only a few holes in the far bale, all low. Even whoever stood here missed, and kept missing, and came back."},
  {id:'worn',label:'The worn ground',at:[800,860,200,40],t:"The ground in front of the post is bare, the exact shape of two feet set a little apart.",opens:["Stand exactly where they stood","worn"],snd:'steps'},
  {id:'bow',label:'The bow on the post',when:(s,n)=>!s.bow&&!n.held,at:[1310,620,70,170],t:"The bow is smooth with handling, dark at the grip. It looks less like a weapon and more like a tool someone loved."},
  {id:'stag',label:'The stag',when:(s,n)=>n.stag,at:[1240,520,110,110],t:[{l:"The skill matters, but the relationship matters more."},"The words come back to me from somewhere, maybe from the board over the bales. The stag flicks one ear toward me."],snd:'breath'},
  {id:'wind',label:'The wind in the grass',at:[300,780,200,100],t:"The wind leans the grass all one way. If I shot now, it would lean my arrow too. The field has opinions, and they are worth listening to.",snd:['loop_wind_1',{v:.1}]}
 ],
 butch:[
  {id:'frame',label:'The door frame',at:[65,420,60,280],t:["The full words, burned down the length of the frame:",{l:"Death is not avoidable at any scale... life and death are not opposites, one isn't good and one isn't bad, they are part of a circle, and feed one another."}]},
  {id:'gambrel',label:'The gambrel',at:[600,340,110,60],t:["The steel bar hangs from its pulley, cold to the touch.",{e:"A gambrel through the Achilles tendons, hoisted clear of the ground. Table, knives and buckets ready first."}],snd:['chain_1',{v:.07}]},
  {id:'knives',label:'The knives',at:[300,300,170,80],t:"A skinning knife worn thin from years of sharpening. A whole life of learning is in the shape of that steel: where it was used, what it was asked to do.",snd:['unsheath_1',{v:.07}]},
  {id:'screen',label:'The screen wall',at:[1210,340,180,140],t:["The night air moves through the screen, cold. Everything in here is built to keep it moving.",{e:"Age a goat at 34-38°F for 5-10 days. The first time, work with an experienced hand."}]},
  {id:'salt',label:'The salt barrel',at:[1355,730,80,90],t:"A barrel of coarse salt. Dry curing takes weeks, or months. Nothing about this room is in a hurry, except keeping things cold.",snd:['crumble_1',{v:.06}]}
 ],
 end:[
  {id:'house',label:'The house',at:[430,490,190,110],t:s=>(s.marks||[]).length>=2?"Around the doorframe, the wall catches the starlight in small places. Something is scratched there. I could go and look.":"The house sits low and warm, like an animal asleep with one eye on the yard."},
  {id:'fire',label:'The fire',at:[1000,690,90,70],t:"The fire has burned down to its heart. Red, then less red, then red again, like something breathing in its sleep.",snd:['fire_catch_1',{v:.05,lp:1200}]},
  {id:'stag',label:'Something pale',at:[1440,520,80,80],t:"It is there, and then it isn't, and I find I don't need it to be either."},
  {id:'sky',label:'The river of stars',at:[800,260,280,110],t:"The pale river is right overhead now. The same one I walked under on the road. It feels like a long time ago, and like this morning, and like it hasn't happened yet."}
 ],
 chapter:[
  {id:'stars',label:'The stars',when:(s,n)=>n.k=='chapter',at:[800,350,300,150],t:[{v:"See you in the morning."}]},
  {id:'ridge',label:'The dark ridge',when:(s,n)=>n.k=='chapter',at:[400,780,240,80],t:"The ridge is a line of no-stars along the bottom of the sky. Somewhere behind it, a house, a fire burned down to coals, a goat asleep standing up."},
  {id:'drift',label:'The slow turning',when:(s,n)=>n.k=='chapter',at:[1250,500,200,140],t:"If I watch long enough, the whole sky turns, slowly, around one still point. Everything moving. Something not."}
 ]
}});

/* ================= art and movement: colour, living layers, and the dream =================
 Painted over the engine's pictures of ch1's places (and shared with micro.js as HS.ch1Vivid).
 Each place gets a soft wash of vivid colour (static), and at least three slow living layers on top:
 light that drifts through warm hues, drifting cloud and mist, rising pollen or embers, fireflies that,
 if you stay still a while, fall into one shared slow pulse. At thresholds, at night and in awe, nature
 turns quietly visionary (n.dream below). Transform, opacity and one dash only; no filters animated.
 Particles are halved under 500px wide; everything goes still under reduced motion and pauses when hidden.
 Art only: node text, choices and ids are untouched. */
(()=>{
const A=HS.art,W=1600,H=900,f=A.f,rng=A.rng;
const ph=()=>{try{return innerWidth<500}catch(e){return false}};
const cap=n=>ph()?Math.max(1,Math.ceil(n*.5)):n;
const C={ember:'#ff9a3c',saffron:'#ffc15a',rose:'#e0526b',plum:'#5a2a6e',verd:'#2fa58a',lichen:'#bcd04a',aspen:'#f2c33a',glacier:'#8fd3ff',ultra:'#2b3aa8',teal:'#3fe0c5',pearl:'#fff4e0'};
const CSS=`.c1x{animation:c1x 42s ease-in-out infinite;opacity:0}
@keyframes c1x{0%{opacity:0}33%{opacity:1}66%{opacity:0}100%{opacity:0}}
.c1brb{transform-box:fill-box;transform-origin:50% 100%;animation:c1brb 7s ease-in-out infinite alternate}
@keyframes c1brb{from{transform:scale(1,1)}to{transform:scale(1.014,1.02)}}
.c1wv{animation:c1wv 34s ease-in-out infinite alternate}
@keyframes c1wv{from{transform:translateX(-70px)}to{transform:translateX(70px)}}
.c1bob{transform-box:fill-box;transform-origin:50% 50%;animation:c1bob 3.2s ease-in-out infinite alternate}
@keyframes c1bob{from{transform:translateY(-6px) rotate(-6deg)}to{transform:translateY(6px) rotate(6deg)}}
.c1rise{animation:c1rise 15s linear infinite;opacity:0}
@keyframes c1rise{0%{transform:translate(0,0);opacity:0}15%{opacity:.95}80%{opacity:.55}100%{transform:translate(34px,-180px);opacity:0}}
.c1pl{animation:c1pl 5.6s ease-in-out infinite}
@keyframes c1pl{0%,100%{opacity:.12}50%{opacity:1}}
.c1early{animation:c1fo 9s ease 16s both}
@keyframes c1fo{to{opacity:0}}
.c1late{animation:c1fi 9s ease 16s both}
@keyframes c1fi{from{opacity:0}to{opacity:1}}
.c1orb{animation:c1orb 240s linear infinite}
.c1orbr{animation:c1orb 300s linear infinite reverse}
@keyframes c1orb{to{transform:rotate(360deg)}}
.c1flow{animation:c1flow 9s linear infinite}
@keyframes c1flow{to{stroke-dashoffset:-600}}
.c1flit{animation:c1flit 17s ease-in-out infinite}
@keyframes c1flit{0%,100%{transform:translate(0,0)}25%{transform:translate(140px,-34px)}50%{transform:translate(300px,12px)}75%{transform:translate(130px,44px)}}
.c1hb{transform-box:fill-box;transform-origin:50% 50%;animation:c1hb 5.6s ease-in-out infinite}
@keyframes c1hb{0%,100%{transform:scale(.94);opacity:.5}50%{transform:scale(1.07);opacity:1}}
@media(prefers-reduced-motion:reduce){.c1x,.c1brb,.c1wv,.c1bob,.c1rise,.c1pl,.c1early,.c1late,.c1orb,.c1orbr,.c1flow,.c1flit,.c1hb{animation:none}.c1x{opacity:.4}.c1rise{opacity:.6}.c1early{opacity:.5}.c1late{opacity:.6}}`;
try{if(!document.getElementById('c1css')){const st=document.createElement('style');st.id='c1css';st.textContent=CSS;document.head.appendChild(st)}}catch(e){}
const rad=(id,c,a=.85)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".35" stop-color="${c}" stop-opacity="${f(a*.34)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const DEF=`<defs>${Object.entries(C).map(([k,c])=>rad('c1'+k,c)).join('')}</defs>`;
const u=k=>`url(#c1${k})`;
/* a soft glow */
const glo=(x,y,rx,ry,k,o=.5,cls='',st='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${u(k)}" opacity="${f(o)}"${cls?` class="${cls}"`:''}${st?` style="${st}"`:''}/>`;
/* light that drifts through hues: a few glows crossfading, opacity only */
const hueL=(x,y,rx,ry,ks=['ember','rose','saffron'],o=.45,T=42)=>ks.map((k,i)=>glo(x,y,rx,ry,k,o,'c1x',`animation-duration:${T}s;animation-delay:-${f(i*T/ks.length)}s`)).join('');
/* soft cloud and mist bodies that drift (gradients, no filters) */
const drift=(seed,n,y0,y1,k,o=.3,w0=260,w1=520)=>{const r=rng(seed);let s='';n=cap(n);for(let i=0;i<n;i++)s+=`<g class="c1wv" style="animation-delay:-${f(r()*34)}s;animation-duration:${f(28+r()*24)}s">${glo(r()*W,y0+r()*(y1-y0),w0+r()*(w1-w0),18+r()*26,Array.isArray(k)?k[i%k.length]:k,o*(.6+r()*.4))}</g>`;return s};
/* rising specks: pollen, spores, embers, bubbles */
const rise=(seed,n,x0,x1,y0,y1,cols,R=2,o=.6)=>{const r=rng(seed);let s='';n=cap(n);for(let i=0;i<n;i++){const c=cols[i%cols.length],x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),rr=R*(.6+r()*.8);s+=`<g class="c1rise" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(11+r()*10)}s"><circle cx="${x}" cy="${y}" r="${f(rr*5)}" fill="${u(c)}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${f(rr)}" fill="${C[c]}"/></g>`}return s};
/* coloured twinkles: stars, glints, wet light */
const twk=(seed,n,x0,x1,y0,y1,cols,R=1.6)=>{const r=rng(seed);let s='';n=cap(n);for(let i=0;i<n;i++){const c=cols[i%cols.length],x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),rr=R*(.6+r()*.9);s+=`<g class="c1pl" style="animation-delay:-${f(r()*9)}s;animation-duration:${f(3.5+r()*6)}s"><circle cx="${x}" cy="${y}" r="${f(rr*6)}" fill="${u(c)}" opacity=".55"/><circle cx="${x}" cy="${y}" r="${f(rr)}" fill="#fffdf4"/></g>`}return s};
/* fireflies: they wander; stay still a while and they fade, and another group fades in, pulsing together at a breath's pace */
const flies=(seed,n,x0,x1,y0,y1,cols=['lichen','saffron'])=>{const r=rng(seed);n=cap(n);let a='',b='';for(let i=0;i<n;i++){const c=cols[i%cols.length],x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0));
  a+=`<g class="ffly" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(7+r()*7)}s"><circle cx="${x}" cy="${y}" r="15" fill="${u(c)}" opacity=".7"/><circle cx="${x}" cy="${y}" r="2.5" fill="#fbf8d0"/></g>`;
  const x2=f(x0+r()*(x1-x0)),y2=f(y0+r()*(y1-y0));b+=`<circle cx="${x2}" cy="${y2}" r="17" fill="${u(c)}" opacity=".75"/><circle cx="${x2}" cy="${y2}" r="2.6" fill="#fffbe0"/>`}
  return `<g class="c1early">${a}</g><g class="c1late"><g class="c1pl" style="animation-duration:5.6s">${b}</g></g>`};
/* a thread of light running along a path */
const flow=(d,col,w=2,o=.6,T=9,dash='70 530',delay=0)=>`<path d="${d}" fill="none" stroke="${C[col]||col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}" opacity="${o}" class="c1flow" style="animation-duration:${T}s;animation-delay:-${f(delay)}s"/>`;
/* a static wash of vivid colour laid softly over the whole picture */
let TID=0;
const tint=(stops,o=.5,mode='soft-light',dir='v')=>{const id='c1t'+(TID++%997);return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${dir=='h'?1:0}" y2="${dir=='h'?0:1}">${stops.map(([of,c,a])=>`<stop offset="${of}" stop-color="${C[c]||c}" stop-opacity="${a==null?1:a}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})" opacity="${o}" style="mix-blend-mode:${mode}" pointer-events="none"/>`};
const SKY={dusk:[[0,'plum'],[.38,'rose'],[.58,'saffron'],[.7,'verd'],[1,'plum']],late:[[0,'ultra'],[.36,'plum'],[.56,'ember'],[.68,'verd'],[1,'#1a1030']],night:[[0,'ultra'],[.45,'#3a2a8a'],[.6,'teal',.7],[.72,'verd'],[1,'plum']]};
const sky=(s,o=.55,k)=>tint(SKY[k||A.pk(s)],o);
/* a band of vivid light along the horizon, screen-blended so the low sky glows */
const horizon=(y,k1,k2,o=.35)=>`<g style="mix-blend-mode:screen" pointer-events="none">${glo(800,y,1100,120,k1,o)}${glo(420,y+20,600,70,k2,o*.8)}${glo(1240,y+10,520,60,k2,o*.7)}</g>`;
/* the river of stars given colour */
const milkyC=(o=.5)=>`<g transform="rotate(-18 800 300)" style="mix-blend-mode:screen" pointer-events="none">${glo(700,262,760,60,'rose',o*.45)}${glo(900,270,700,40,'teal',o*.4)}${glo(800,256,900,90,'ultra',o*.6)}</g>`;
/* rings of light that open outward like breath */
const rings=(x,y,r,col,o=.4,n=3)=>A.breathe(x,y,r,C[col]||col,n,o);
HS.ch1Vivid={C,DEF,glo,hueL,drift,rise,twk,flies,flow,tint,horizon,rings,cap,ph,u};

/* where the stag's body is (matches the kit's stag drawing), for a breath of pale light around it */
const stagAt=(x,y,s)=>[x-10*s,y-120*s];
const lit=s=>!!s.lit;
const DL=()=>A.DL|0;
const scr=m=>`<g style="mix-blend-mode:screen" pointer-events="none">${m}</g>`;

/* ---------- static colour, painted over the engine's picture ---------- */
const PAINT={
 black:(s,n)=>n.k=='door'?scr(glo(800,470,220,330,'glacier',.22)+glo(800,470,140,260,'ultra',.35)):'',
 road:s=>sky(s,.5,'night')+milkyC(.7)+horizon(600,'ultra','teal',.25),
 gate:s=>sky(s,.55,'dusk')+horizon(520,'rose','saffron',.32)+scr(glo(800,418,520,46,'saffron',.28)),
 yard:s=>{const nt=A.pk(s)=='night';return sky(s,.62)+horizon(480,nt?'ultra':'rose',nt?'teal':'saffron',.4)+scr(glo(430,790,320,70,'teal',.45)+glo(1230,330,260,180,'ember',.3)+(nt?milkyC(.6):''))},
 fire:s=>sky(s,.5,lit(s)?'night':A.pk(s))+(lit(s)?scr(glo(800,740,700,220,'ember',.45)+glo(800,700,360,160,'rose',.3)):horizon(560,'rose','saffron',.3)),
 barn:()=>tint([[0,'plum'],[.35,'#7a2a3a'],[.6,'ember'],[1,'saffron']],.42),
 water:s=>sky(s,.5)+horizon(540,'rose','saffron',.25)+scr(glo(800,720,820,200,'teal',.22)+glo(800,600,600,40,'rose',.25)),
 ditch:s=>sky(s,.5,A.pk(s)>'d'?A.pk(s):'late')+scr(glo(800,780,260,200,'glacier',.25)),
 creek:()=>tint(SKY.late,.5)+scr(glo(780,760,380,200,'glacier',.3)+glo(780,600,200,80,'teal',.25)),
 house:s=>sky(s,.5)+horizon(420,'rose','saffron',.22)+(s.lamp||s.doorOpen?scr(glo(1070,560,380,240,'ember',.35)):''),
 inside:s=>tint([[0,'plum'],[.4,'#6a2a38'],[.75,'ember'],[1,'saffron']],s.lamp||s.stove?.42:.22)+(!s.lamp&&!s.stove?scr(glo(1100,380,260,240,'ultra',.35)):''),
 garden:s=>sky(s,.5,A.pk(s)=='dusk'?'late':A.pk(s))+scr(glo(470,760,520,160,'verd',.22)+glo(1300,170,200,200,'glacier',.25)),
 cellar:()=>tint([[0,'ultra'],[.4,'plum'],[1,'#1a0c20']],.45)+scr([[60,200,'rose'],[60,420,'lichen'],[1180,200,'saffron'],[1180,420,'rose']].map(([x,y,k])=>glo(x+180,y+80,200,60,k,.3)).join('')),
 range:s=>sky(s,.5,A.pk(s)=='dusk'?'late':A.pk(s))+horizon(520,'plum','teal',.25)+scr(glo(1340,170,240,240,'glacier',.2)),
 butch:()=>tint([[0,'ultra'],[.5,'#1f4a6a'],[1,'#0a1420']],.35),
 end:s=>sky(s,.55,'night')+milkyC(.8)+scr(glo(1000,720,320,110,'ember',.35)),
 chapter:()=>scr(milkyC(1)+glo(1180,742,520,120,'teal',.18)+glo(400,500,500,260,'plum',.35)+glo(1200,300,460,240,'ultra',.4))
};

/* ---------- the living layers, drawn over the engine's own motion ---------- */
const moth=(cx,cy,R,T)=>`<g class="c1orb" style="transform-origin:${cx}px ${cy}px;animation-duration:${T}s"><g transform="translate(${cx+R} ${cy})"><g class="c1bob"><path d="M0 0q-9 -10 -14 -2q6 6 14 2q9 -10 14 -2q-6 6 -14 2" fill="#f4e6c8" opacity=".85"/></g></g></g>`;
const LIFE={
 black:(s,n)=>{const k=n.k;
  if(k=='start')return DEF+`<g class="c1hb" style="animation-duration:1.15s">${glo(800,470,90,90,'rose',.22)}</g>`+drift(11,3,300,640,'plum',.35,300,500)+rise(12,6,560,1040,380,700,['plum','ultra'],1.2,.35);
  if(k=='wait')return DEF+hueL(800,520,260,170,['ember','saffron','rose'],.35)+rise(13,10,700,900,520,620,['ember','saffron'],1.6)+drift(14,3,400,640,'plum',.3);
  return DEF+twk(15,10,746,854,260,660,['glacier','teal','pearl'],1.4)+hueL(800,560,180,300,['glacier','ultra','teal'],.3)+drift(16,3,500,800,'ultra',.25)},
 road:(s,n)=>DEF+twk(21,14,0,1600,20,520,['glacier','rose','saffron','teal'])+drift(22,4,380,540,['ultra','teal'],.28)+flies(23,8,500,1100,640,880,['lichen','teal'])+hueL(1240,600,90,60,['saffron','ember','rose'],.6,30)
  +[[880,860,1.4],[840,740,.95],[822,680,.66]].map(([x,y,k],i)=>`<g class="c1pl" style="animation-delay:-${i*1.8}s;animation-duration:7s">${glo(x,y-40*k,60*k,50*k,'saffron',.35)}</g>`).join('')
  +(n.k=='lookdown'?A.mandala(800,250,260,12,[C.glacier,C.rose,C.teal],7,.22):''),
 gate:(s,n)=>DEF+hueL(800,418,560,70,['saffron','ember','rose'],.3,36)+drift(31,4,140,330,['rose','saffron'],.3)+rise(32,12,340,1260,620,880,['saffron','lichen'],1.6)+flies(33,9,340,1260,600,860)
  +(n.k=='gatewait'?rings(800,418,150,'saffron',.35):''),
 yard:(s,n)=>{const nt=A.pk(s)=='night';return DEF+hueL(430,790,300,62,['glacier','teal','rose'],.35,40)+drift(41,4,120,380,nt?['ultra','teal']:['rose','saffron'],.26)+flies(42,10,140,1500,640,870,nt?['teal','lichen']:['lichen','saffron'])
  +(nt?twk(43,12,0,1600,10,420,['glacier','rose','teal']):rise(44,8,200,1500,600,880,['saffron','lichen'],1.5))+(s.lit?hueL(860,700,180,70,['ember','rose','saffron'],.5,20):'')},
 fire:(s,n)=>{let o=DEF;
  if(lit(s)){o+=hueL(800,760,520,170,['ember','rose','saffron'],.5,24)+rise(51,14,700,900,600,720,['ember','saffron','rose'],1.8,.7)+drift(52,3,380,560,'plum',.3)+twk(53,8,0,1600,20,440,['glacier','rose']);
   if(DL()>=2)o+=`<g transform="translate(800 770) scale(1 .32) translate(-800 -770)">${A.mandala(800,770,300,12,[C.ember,C.rose,C.saffron],5,.35)}</g>`+rings(800,700,120,'ember',.3)}
  else o+=drift(54,4,140,420,['rose','saffron'],.3)+rise(55,10,100,1500,640,880,['saffron','lichen'],1.6)+flies(56,8,100,1500,640,860);
  return o},
 barn:(s,n)=>{let o=DEF+A.LDEF+hueL(1180,260,460,340,['ember','saffron','rose'],.3,30)+rise(61,14,800,1480,160,640,['saffron','pearl'],1.3,.5)+moth(1180,250,70,7.5)
   +[0,1].map(i=>`<g class="c1flit" style="animation-delay:-${i*8}s;animation-duration:${17+i*5}s"><path d="M${380+i*260} ${120+i*30}q10 -10 18 0q8 -10 18 0" stroke="#1a120c" stroke-width="4" fill="none" stroke-linecap="round"/></g>`).join('');
  if(n.k=='goateye'||DL()>=2)o+=glo(854,500,120,120,'saffron',.5,'c1hb')+rings(854,500,70,'aspen',.45)+A.mandala(854,500,150,8,[C.saffron,C.aspen,C.ember],9,.28);
  return o},
 water:(s,n)=>{let o=DEF+hueL(800,640,720,70,['glacier','teal','rose'],.35,44)+drift(71,4,540,640,['glacier','pearl'],.22,300,520)+flies(72,10,0,1600,560,860,['lichen','teal'])
   +(s.visits>=2?twk(73,12,100,1500,600,860,['glacier','pearl','rose'],1.3):rise(74,8,0,1600,600,880,['saffron','lichen'],1.4));
  if(n.stag){const [x,y]=stagAt(1120,574,.55);o+=glo(x,y,150,110,'glacier',.35,'c1hb')}
  if(DL()>=2)o+=`<g transform="translate(800 720) scale(1 .3) translate(-800 -720)">${A.mandala(800,720,340,16,[C.glacier,C.teal,C.rose],3,.35)}</g>`+rings(800,720,110,'teal',.35);
  return o},
 ditch:()=>DEF+['M800 600C780 680 700 780 640 900','M800 610C820 700 900 800 960 900','M796 620C790 720 780 800 800 900'].map((d,i)=>flow(d,i%2?'teal':'glacier',3,.55,6+i*1.5,'60 420',i*2)).join('')
  +A.leaves(81,cap(7),300,1300,420,['#bcd04a','#f2c33a','#2fa58a'])+drift(82,3,560,680,'glacier',.2)+rise(83,8,300,1300,620,880,['lichen','saffron'],1.4),
 creek:(s,n)=>DEF+['M780 560C740 650 600 720 520 900','M800 570C820 680 960 760 1040 900','M790 580C770 700 760 800 780 900'].map((d,i)=>flow(d,i==1?'teal':'glacier',3,.6,5+i,'50 350',i*1.7)).join('')
  +rise(91,12,520,1080,620,880,['glacier','pearl'],1.4,.5)+drift(92,4,480,620,['glacier','teal'],.22)+twk(93,10,0,1600,20,380,['glacier','teal','rose'])+(DL()>=2?A.fractal(94,800,560,90,-90,6,C.glacier,1.6,.3,30):''),
 house:(s,n)=>{const on=s.lamp||s.doorOpen;return DEF+(on?hueL(1070,560,300,200,['ember','saffron','rose'],.35,30)+moth(1070,470,70,9):glo(560,482,140,140,'glacier',.3,'c1hb'))
  +drift(101,4,100,360,['rose','saffron'],.25)+flies(102,9,100,1500,690,880)+rise(103,8,100,1500,640,880,['lichen','saffron'],1.4)},
 inside:(s,n)=>{const on=s.lamp||s.stove;let o=DEF+(on?hueL(860,560,420,300,['ember','saffron','rose'],.3,34)+rise(111,14,500,1200,300,660,['saffron','pearl'],1.2,.45)
   :rise(112,10,980,1240,260,700,['glacier','pearl'],1.2,.45)+hueL(1100,380,240,220,['glacier','ultra','teal'],.3,40))+twk(113,8,975,1225,225,505,['glacier','rose','teal'],1.3);
  if(n.k=='housewindow'||DL()>=2)o+=`<defs><clipPath id="c1win"><path d="M960 520V300Q960 210 1100 210Q1240 210 1240 300V520Z"/></clipPath></defs><g clip-path="url(#c1win)"><g transform="translate(960 190) scale(.175)">${A.aurora(5,420,.9,[C.teal,C.glacier,C.ultra])}</g>${rings(1100,370,60,'teal',.4)}</g>`;
  return o},
 garden:(s,n)=>DEF+rise(121,12,60,880,620,880,['verd','lichen','teal'],1.4,.55)+['M0 860C300 820 520 880 900 840','M60 900C320 860 600 800 900 880'].map((d,i)=>flow(d,i?'aspen':'teal',2,.4,12+i*4,'40 260',i*3)).join('')
  +glo(1200,560,120,140,'saffron',.3,'c1hb')+drift(122,3,440,560,['glacier','pearl'],.2)+(DL()>=1?flies(123,6,60,860,600,840,['teal','lichen']):''),
 cellar:(s,n)=>{let o=DEF+hueL(800,300,420,360,['glacier','plum','teal'],.3,40)+[[60,200],[60,420],[1180,200],[1180,420]].map(([x,y],i)=>rise(131+i,4,x+10,x+350,y+40,y+120,[['rose','lichen','saffron','teal'][i],'pearl'],1,.6)).join('')
   +twk(136,10,40,1560,100,560,['rose','lichen','saffron'],1.2);
  if(DL()>=2)o+=rings(800,146,70,'#b48cff',.45)+glo(800,146,90,60,'plum',.5,'c1hb');
  return o},
 range:(s,n)=>{let o=DEF+drift(141,4,120,260,['glacier','pearl'],.22)+flies(142,8,200,1500,600,820,['lichen','teal'])+rise(143,8,100,1500,620,880,['pearl','lichen'],1.3,.45);
  if(n.stag){const [x,y]=stagAt(1220,590,.62);o+=glo(x,y,170,130,'glacier',n.k=='stagdraw'?.2:.38,'c1hb')+(n.k=='stagstay'||DL()>=2?rings(x,y,90,'glacier',.35):'')}
  if(n.k=='stagdraw')o+=`<defs><radialGradient id="c1vig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05040a" stop-opacity=".55"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#c1vig)" class="c1pl" style="animation-duration:1.3s"/>`;
  if(n.k=='worn'&&DL()>=2)o+=rings(800,860,140,'saffron',.3);
  return o},
 butch:()=>DEF+rise(151,8,980,1440,200,700,['glacier','pearl'],1,.35)+`<defs><clipPath id="c1mesh"><rect x="980" y="160" width="460" height="360"/></clipPath></defs><g clip-path="url(#c1mesh)">${drift(152,3,200,480,'ultra',.35,180,300)}</g>`
  +glo(650,660,460,40,'glacier',.18,'c1x','animation-duration:30s'),
 end:(s,n)=>{const [x,y]=stagAt(1440,560,.32);let o=DEF+twk(161,14,0,1600,10,480,['glacier','rose','teal','saffron'])+flies(162,10,200,1500,620,870,['teal','lichen'])+glo(x,y,90,70,'glacier',.4,'c1hb')+hueL(1000,720,200,70,['ember','rose','saffron'],.5,22);
  if(n.k=='endmarks')o+=twk(163,10,330,530,400,580,['saffron','aspen'],1.6)+rings(430,490,90,'saffron',.4);
  return o},
 chapter:()=>DEF+`<g class="c1orb" style="transform-origin:800px 300px">${[160,250,340,430,520].map((r,i)=>`<circle cx="800" cy="300" r="${r}" fill="none" stroke="${[C.glacier,C.teal,C.rose,C.saffron,C.glacier][i]}" stroke-width="1.2" stroke-dasharray="${f(r*.5)} ${f(r*1.4)}" opacity=".22"/>`).join('')}</g>`
  +drift(171,4,300,700,['plum','ultra','teal'],.3,300,600)+twk(172,12,0,1600,0,720,['glacier','rose','teal'])
};

const art={},live={};
for(const k of Object.keys(PAINT)){const a0=HS.ART[k];if(a0)art[k]=(s,n)=>{let o=a0(s,n);try{o+=PAINT[k](s,n)}catch(e){console.warn('ch1 paint',k,e)}return o}}
for(const k of Object.keys(LIFE)){const l0=HS.LIVE[k];live[k]=(s,n)=>{let o='';try{o=l0?l0(s,n):''}catch(e){console.warn('ch1 live',k,e)}try{o+=LIFE[k](s,n)}catch(e){console.warn('ch1 life',k,e)}return o}}
HS.register({id:'ch1',art,live});

/* ---------- how deep the dream goes, node by node (art metadata only) ---------- */
const DEEP={wait:1,door:2,look:2,lookdown:3,gate:1,gatewait:3,
 drillaway:1,firesit:2,firestars:2,firegaze:2,firefelt:1,
 milkask:1,milkfeel:1,barnstay:2,goateye:2,
 listen:1,stagpond:2,pondsky:2,ditchread:1,gateleave:1,creekfelt:1,creekup:2,
 houserest:1,letteropen:1,housewindow:2,
 soil:1,cellar:2,cellarfelt:1,
 rangestag:1,stagnotready:1,stagstay:2,worn:2,practice:1,stagdraw:0,stagtake:0,
 butch:0,butchways:0,bwatch:0,bfeel:0,bask:0,bcool:0,bfelt:0,bcircle:0,
 end:1,end2:2,endmarks:3};
for(const[k,l]of Object.entries(DEEP))if(HS.N[k]&&HS.N[k].dream==null)HS.N[k].dream=l;
})();

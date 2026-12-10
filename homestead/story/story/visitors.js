/* ================= visitors: who comes when you sit a while =================
 The template for the visitor cast and for journeys into the living world. Read "Stillness and visitors" in PLUGIN.md.
 Prefix: vis_. One complete example lives here: the white-feathered crow at the fire circle.

 How it plays: at the fire, once it is lit, the player stays still (or taps "sit a while" on the picture). The first stillness
 moment there is the small life of the place (secrets.js: a coal rolls out by your foot). Once the fire circle's stillness
 reaches 30, the next moment brings the crow: she flies in and lands on a ring stone, and the margin offers to stay with her.
 Four pages of talk (her words write themselves in light, not ink), one teaching copied in exactly from the books (crows),
 and one small journey: up over the homestead with her (dream 2), then higher (dream 3), then back to the fire where you sat,
 with her leaving and the journal noting it. */
(()=>{
const A=HS.art;
const CROW='vis_crow';

/* ---------- the visitor ---------- */
HS.visitor({
  id:CROW,
  name:'The white crow',              /* for screen readers only; she is never named on the page */
  where:['fire'],                     /* arts (or node ids) where she may come */
  when:s=>!!s.lit,                    /* warm stones only */
  stillness:30,                       /* stillness at the fire circle (plus a quarter of all stillness) before she comes */
  weight:1,
  at:{fire:[1032,742,1.9,1]},         /* on a ring stone right of the fire, facing it: [x,y,scale,flip] */
  arrive:'fly',leave:'fly',
  ink:'#d8e6ff',                      /* her words, and the light she gives off while speaking */
  glow:[6,-34,62],                    /* where that light sits on her figure, and its size */
  figure:(s,o)=>A.crow(0,0,1,{pose:o.pose,rim:'#ffffff'}),
  sound:'vis_caw',
  notice:["Wings, close over my head. Something pale comes down out of the dark and lands on a stone of the ring.",
    "A crow. A crow as white as ash, every feather of her. She folds herself small and looks at me with one eye."],
  invite:'Stay still and let her look',
  talk:'vis_crow0',
  go:'Go with her',
  parting:s=>{const flew=(s.been||[]).includes('vis_crowj0');s.vis_feather=1;s.vis_crowch=HS.chapterOf(s);
    return flew?["I am sitting by the fire. I haven't moved. My legs are stiff, as if I had been here a long while, and the coals have gone down to a red murmur.",
      "On the stone where she stood there is one white feather. When I look up, a pale shape is crossing the stars toward the ridge.",
      "I lay the feather in this book, here, between these pages."]
    :["She lifts off without a sound, crosses the firelight once, low, and is gone into the dark.",
      "On the stone where she stood, one white feather. I lay it in this book, here, between these pages."]}
});

/* ---------- the talk: normal nodes, art '@here' (the place where you sat), speaker = the visitor ---------- */
const N={
  vis_crow0:{art:'@here',speaker:CROW,
    t:["I don't move. She walks the rim of the ring, stone to stone, and stops on the one nearest my knee.",
      "Up close she isn't pure white. There is grey at the tips, like the edge of a coal.",
      {say:"You stayed."},
      "Her voice isn't in my ears, exactly. It is more like remembering something someone once said to me."],
    c:[["Stay still","vis_crow1"],["Ask what she wants","vis_crow2"]]},
  vis_crow2:{art:'@here',speaker:CROW,
    t:["\"What do you want?\" It comes out too loud. She doesn't flinch.",
      {say:"Want. Hm."},
      "She looks at the ash, then at the dark past the woodpile, then back at me.",
      {say:"Grubs. Warm stones. To know who sits at this fire."}],
    c:[["Hold still and let her look","vis_crow1"]]},
  vis_crow1:{art:'@here',speaker:CROW,
    t:["She tips her head and looks at me with one eye. Then she turns and looks with the other, slowly, the way you read both pages of an open book.",
      {say:"Turn a little. The other side."},
      "I turn my face to the fire. I can feel her looking at my ear, my jaw, the soot on my hands.",
      {say:"There. Now I have you."},
      "Later I find the page on crows in the animal notes and copy it in, word for word:",
      {e:"Crows pull up sprouting seed, but they eat huge numbers of grasshoppers, grubs and cutworms. They remember faces for years, and teach other crows. Net or cover seed rows until the sprouts are a few inches tall."}],
    c:[["Ask what she will do with it","vis_crow3"],["Let her be","@part"]]},
  vis_crow3:{art:'@here',speaker:CROW,
    t:["\"What will you do with it? My face.\"",
      {say:"Keep it. Tell it."},
      "She shakes out every feather at once, the way you shake out a blanket, and settles again.",
      {say:"The others will know you. Next spring. The spring after. Their young ones, who were never here."},
      {say:"Come and see how far a face goes."}],
    c:[["Stay by the fire","@part"]],
    journey:{guide:CROW,into:'vis_crowj0'}},       /* adds "Go with her" (her `go` label): 2 choices in all */

  /* ---------- the journey: any art, the engine lifts the dream to 2, then 3; n.figure draws her beside you ---------- */
  vis_crowj0:{art:'vis_crowsky',where:'Over the homestead',figure:[1190,300,2.3,0,'fly'],
    t:["I don't get up. And then the fire is below me, small as a coin, and the cold is under my arms, and I am up.",
      "She is beside me, white against the dark, her wingtips almost at my fingers.",
      "The homestead from above: the grass roof, the barn, the pond holding its stars, the ditch a silver thread. And on every fence post, every branch along the ridge, a dark shape, turning its head as we pass.",
      {say:"That one. Remember."}],
    c:[["Go higher","vis_crowj1"],["Come back down","@part"]]},
  vis_crowj1:{art:'vis_crowsky',high:1,figure:[1120,360,2,0,'fly'],
    t:["Higher. Wings, not arms. No one flying. Flying.",
      "Along the ridge the face goes from crow to crow like a coal passed from hand to hand. Each one turns it over, keeps it warm, passes it on.",
      "Down the valley, over the next ridge, into springs that haven't come yet, to birds not yet out of the egg.",
      "{drift}The face isn't anyone's now. It is being kept.{/drift}",
      {say:"There. Now you are kept."}],
    c:[["Come back down","@part"]]}
};

/* ---------- the picture for the journey: the homestead from the air at night ---------- */
const ART={
  vis_crowsky:(s,n)=>{const p=A.PAL.night,hi=!!(n&&n.high),r=A.rng(hi?62:61);
    let o=A.defs(p)+A.skyL(p,800,260)+A.stars(170,hi?63:61,340)+A.ridge(611,300,50,p.far)+A.mist(318,.2,61)
      +`<path d="M0 340C420 318 1180 318 1600 340V900H0Z" fill="${A.mix(p.ground,p.far,.4)}"/>`
      +`<path d="M0 470C300 440 520 500 900 470S1400 430 1600 460M0 600C380 570 700 640 1100 600S1450 560 1600 590" stroke="${A.mix(p.grass,p.far,.3)}" stroke-width="40" fill="none" opacity=".35"/>`
      +A.spruces(612,0,1600,352,22,'#0a0d14',.45)
      +`<path d="M160 420C380 470 420 560 520 640S700 760 640 900" stroke="#c8d6f0" stroke-width="3" fill="none" opacity=".5"/>`
      +`<ellipse cx="520" cy="650" rx="130" ry="40" fill="url(#wat)"/>`;
    for(let i=0;i<14;i++)o+=`<circle cx="${A.f(420+r()*200)}" cy="${A.f(630+r()*40)}" r="${A.f(.8+r()*1.2)}" fill="#e8ecff" class="tw" style="animation-delay:-${A.f(r()*3)}s"/>`;
    o+=A.house(760,520,.32,1,1)+A.barn(1010,480,.3,1)+A.LDEF+A.glow(700,690,70,34,.85,'flick')+`<circle cx="700" cy="690" r="4" fill="#ffd590"/>`;
    /* the fence line, and a crow on every post */
    let fence='',crows='';for(let i=0;i<13;i++){const t=i/12,x=120+t*1380,y=820-t*230,h=34-t*14;fence+=`M${A.f(x)} ${A.f(y)}v${A.f(-h)}`;
      if(r()<.85)crows+=A.crow(x,y-h,.34-t*.14,{white:false,seed:i,flip:r()<.5,slow:1})}
    o+=`<path d="M120 806C600 720 1000 650 1500 576" stroke="#1a1820" stroke-width="2" fill="none" opacity=".7"/><path d="${fence}" stroke="#1a1820" stroke-width="4"/>`+crows;
    if(hi||A.DL>=3)o+=A.lightLines(64,4,560,840,['#d8e6ff','#ffd27a','#9dff9a'],.55,2.2);
    return o}
};

HS.register({id:'visitors',nodes:N,art:ART,
  beds:{vis_crowsky:k=>{k.wind(.08,520);k.hum(55,.006);k.every([6,13],()=>k.play(['garden_crow_1','garden_crow_2','arc_crow'],{v:.025,pan:k.R(-.8,.8),rate:k.R(.9,1.05),w:.8}));return 4}},
  sfx:{vis_caw:k=>{k.play('cloth_1',{v:.05,rate:1.5});k.play('garden_crow_1',{v:.05,at:.9,w:.5})}},
  oneshots:{vis_crowj1:k=>k.chime(.02,0,null,true)},
  outdoor:['vis_crowsky'],
  hooks:{nightfall:s=>s.vis_feather&&s.vis_crowch==HS.chapterOf(s)?"A white crow knows my face now. There is a feather in this book to prove it.":null}
});
})();

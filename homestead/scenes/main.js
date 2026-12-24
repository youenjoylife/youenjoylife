/* Homestead, the scenes: the painted world of the 3D game, seen one fixed place at a time.
   Chapters add their places to the engine; chapter one (the woods and the ridge) is built with the world, and chapter
   two (the pen and the stream) is loaded when chapter one ends, or at once when a saved walk is already in it. */
import { buildWorld, boot, chapters } from './engine.js';
import { chapter1 } from './ch1.js';

chapters({ 2: () => import('./ch2.js').then(m => m.chapter2) });
buildWorld(() => chapter1.build());
boot(chapter1.first, chapter1);

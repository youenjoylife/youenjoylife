/* Homestead, the scenes: the painted world of the 3D game, seen one fixed place at a time.
   Chapters add their places to the engine; chapter one is the woods and the ridge. */
import { buildWorld, boot } from './engine.js';
import { chapter1 } from './ch1.js';

buildWorld(() => chapter1.build());
boot(chapter1.first);

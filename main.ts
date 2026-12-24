// Paints "Caught Red-Pawed" and writes it where the grader looks: /output/entry.png.
import { writeFileSync } from 'node:fs';
import { Canvas } from './raster.ts';
import { encodePng } from './png.ts';
import { drawRoom, drawWindow, drawTree, drawLights } from './room.ts';
import { drawBody, drawHead, drawEars, drawFace, drawTurkey, drawMuzzle, drawHat, drawPaws } from './dog.ts';
import { drawTable, drawPlatter, drawSpills, drawWineGlass, drawSprouts, drawGravyBoat, drawBrokenPlate, drawDebris } from './dinner.ts';
import { drawPointingArm, drawBubble } from './caught.ts';

const c = new Canvas(1024, 1024);

// back to front
drawRoom(c);
drawWindow(c);
drawTree(c);
drawLights(c);

drawBody(c);
drawTable(c);
drawPaws(c); // before the roast, so the forearms come out from behind it
drawHead(c);
drawEars(c);
drawFace(c);
drawTurkey(c);
drawMuzzle(c);
drawHat(c);

drawSpills(c);
drawPlatter(c);
drawWineGlass(c);
drawSprouts(c);
drawGravyBoat(c);
drawBrokenPlate(c);
drawDebris(c);

drawPointingArm(c);
drawBubble(c);

writeFileSync(process.argv[2] ?? '/output/entry.png', encodePng(c));

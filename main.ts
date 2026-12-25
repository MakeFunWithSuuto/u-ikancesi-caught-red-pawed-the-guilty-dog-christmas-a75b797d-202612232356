// Writes the picture where the grader looks, or to the path given as the first argument.
import { readFileSync, writeFileSync } from 'node:fs';

// The gate takes a whole PNG or JPEG under the name entry.png. This one is a JPEG,
// because a PNG of a render this detailed would be over the 1 MiB cap.
const picture = readFileSync(new URL('./assets/entry.jpg', import.meta.url));
const target = process.argv[2] ?? '/output/entry.png';
writeFileSync(target, picture);

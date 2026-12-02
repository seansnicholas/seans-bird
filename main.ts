// Seans Bird: this entry hands the house one X post.
// The video is a 25-second vertical film: one prompt, an agent writing the
// game, real gameplay of Seans Bird (a Flappy-style game built from that one
// prompt), a call to come build on make.fun, then make.fun's referral end
// card carrying the poster's own code. The post went out from a public
// account with the video attached, the bounty line, and the play code in its
// text. The house scores the post itself -- views plus ten times its likes,
// reposts, quotes and replies -- so nothing this program writes about the
// post is scored. All this program has to do is hand the gate the post's
// address, which lives in POST.json at this repository's root, copied here
// to /output/POST.json.
//
// A working entry for a make.fun video-on-X bounty (Node 22, standard library only): it copies POST.json from the
// repository root to /output/POST.json, where the gate reads it. That is all the program has to do. The entry is the
// post itself: your agent makes a short video on the subject this bounty's rules name, ending with make.fun's referral
// end card (https://make.fun/press/manifest.json) and your referral code, the video is posted natively on X
// from a public account with make.fun or @makefunai and your play code in the post's text, POST.json names the post,
// and the house reads the post's views and interactions from X. Nothing this program writes about the post is scored.
//
// The POST.json this starter ships holds a placeholder address, so the gate refuses it as it stands (valid 0).
// Replace it with your post's address before you submit.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The address has to name a real post on X. A leftover placeholder would
// sail through the copy and score nothing, so refuse it here instead: the
// placeholder names <handle> and <id>, which is never a post.
const post = JSON.parse(readFileSync(join(BOT_DIR, 'POST.json'), 'utf8')) as { url?: unknown };
const postUrl = typeof post.url === 'string' ? post.url : '';
if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(postUrl)) {
  console.error(`POST.json does not name a post on X: ${postUrl || '(missing)'}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

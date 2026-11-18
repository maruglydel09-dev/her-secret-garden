// Fixed imports keep the private artwork out of the public static asset tree.
// Cloudflare Pages bundles these binary modules as ArrayBuffers.
import owlPost from "./private-birthday-artwork/birthday-owl-post.bin";
import chocolateMimisaur from "./private-birthday-artwork/birthday-chocolate-mimisaur.bin";
import bouquet from "./private-birthday-artwork/birthday-bouquet.bin";
import memoryBottle from "./private-birthday-artwork/birthday-memory-bottle.bin";
import bouquetPng from "./private-birthday-artwork/birthday-bouquet-png.bin";

export const BIRTHDAY_ASSETS = Object.freeze({
  "birthday-owl-post.svg": Object.freeze({
    contentType: "image/svg+xml; charset=UTF-8",
    body: owlPost
  }),
  "birthday-chocolate-mimisaur.svg": Object.freeze({
    contentType: "image/svg+xml; charset=UTF-8",
    body: chocolateMimisaur
  }),
  "birthday-bouquet.svg": Object.freeze({
    contentType: "image/svg+xml; charset=UTF-8",
    body: bouquet
  }),
  "birthday-memory-bottle.svg": Object.freeze({
    contentType: "image/svg+xml; charset=UTF-8",
    body: memoryBottle
  }),
  "birthday-bouquet.png": Object.freeze({
    contentType: "image/png",
    body: bouquetPng
  })
});

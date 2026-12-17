import { xchacha20poly1305 } from "@noble/ciphers/chacha";
import {
  bytesToHex,
  hexToBytes,
  utf8ToBytes,
  bytesToUtf8,
} from "@noble/ciphers/utils";
export type Card = {
  title: string;
  url: string;
  notes: string;
  section: string;
  tags: string;
  preview: string;
  file?: string;
  name?: string;
};
export const blank: Card = {
  title: "",
  url: "",
  notes: "",
  section: "",
  tags: "",
  preview: "",
};
export function organize(item: Card) {
  let url = item.url.trim(),
    title = item.title.trim(),
    section = "",
    preview = item.preview;
  if (url) {
    const u = new URL(url.includes(":") ? url : "https://" + url);
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password)
      throw Error("Use a public HTTP or HTTPS address");
    url = u.href;
    const h = u.hostname.replace(/^www\./, "");
    title ||= h;
    const yt = /^(?:(?:m\.)?youtube\.com|youtu\.be)$/.test(h);
    const id =
      h === "youtu.be"
        ? u.pathname.slice(1)
        : u.searchParams.get("v") || u.pathname.split("/")[2];
    if (yt && id && /^[\w-]{11}$/.test(id))
      preview = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    section =
      yt ||
      /(^|\.)(vimeo.com|tiktok.com)$/.test(h) ||
      /\.(mp4|webm)$/i.test(u.pathname)
        ? "Videos"
        : /\.pdf$/i.test(u.pathname)
          ? "Documents"
          : /^(github.com|gitlab.com|stackoverflow.com)$/.test(h)
            ? "Code"
            : /^(instagram.com|x.com|reddit.com)$/.test(h)
              ? "Social"
              : /^(amazon.in|flipkart.com)$/.test(h)
                ? "Shopping"
                : "Articles";
  }
  if (!title && !item.notes.trim() && !item.file)
    throw Error("Add a link, file, note or title");
  return {
    ...item,
    title: title || item.name || item.notes.slice(0, 60),
    section: item.section.trim() || section || (item.file ? "Files" : "Notes"),
    url,
    preview: /^https:\/\//.test(preview) ? preview : "",
  };
}
export const randomHex = (random: (n: number) => Uint8Array, n = 32) =>
  bytesToHex(random(n));
export function seal(
  key: string,
  id: string,
  value: unknown,
  random: (n: number) => Uint8Array,
) {
  const nonce = random(24);
  return (
    bytesToHex(nonce) +
    bytesToHex(
      xchacha20poly1305(hexToBytes(key), nonce, utf8ToBytes(id)).encrypt(
        utf8ToBytes(JSON.stringify(value)),
      ),
    )
  );
}
export function open(key: string, id: string, box: string) {
  return JSON.parse(
    bytesToUtf8(
      xchacha20poly1305(
        hexToBytes(key),
        hexToBytes(box.slice(0, 48)),
        utf8ToBytes(id),
      ).decrypt(hexToBytes(box.slice(48))),
    ),
  );
}

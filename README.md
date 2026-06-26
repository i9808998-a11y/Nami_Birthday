# Birthday Website — Setup Notes

## 1. Set her name
Open `script.js` and edit the top of the file:
```js
const CONFIG = {
  name: "Riya",   // <-- change this
  ...
};
```
It updates automatically on every page (title, hero, navbar, surprise text).

## 2. Add real photos
Open `gallery.html`. Each `.gallery-item` currently uses a soft gradient
placeholder. Replace the `src="data:image/svg+xml..."` with your own image
path, e.g. `src="photos/photo1.jpg"`, and update the matching
`data-caption="..."` text on the same `.gallery-item` div (used both for the
caption overlay and the modal popup).

## 3. Add music (optional)
Place a soft instrumental file named `music.mp3` in this same folder.
The music button (♫ / ♪) in the navbar plays/pauses it and remembers the
state as you move between pages. If you don't add a file, the button still
works, it just won't have a track to play.

## 4. Open it
Just double-click `index.html` — no build step, no server, no frameworks.
All four pages (`index.html`, `gallery.html`, `message.html`,
`surprise.html`) share `style.css` and `script.js`.

## Pages
- **index.html** — animated hero with her circular childhood photo (glowing rotating ring + sparkles), name reveal, "Enter Surprise" button, timeline of appreciation
- **gallery.html** — photo grid with hover zoom + full-screen modal (arrow keys / click to navigate)
- **message.html** — messages typed out one by one, glowing italic text
- **surprise.html** — reveal button → confetti + canvas fireworks + CSS birthday cake + final message

## 5. Add her childhood photo (circular logo on index.html)
Open `index.html`, find `id="hero-photo"` near the top of the `.hero`
section, and replace the placeholder `src="data:image/svg+xml..."` with
her real photo path, e.g.:
```html
<img src="photos/baby-photo.jpg" alt="A small photo of her, years ago" id="hero-photo">
```
It's already framed with a glowing spinning ring, soft floating motion,
and twinkling sparkles — just drop the photo in and it's done.

## 6. Add her photo on the surprise page too
Open `surprise.html`, find `id="surprise-photo"`, and swap the placeholder
`src="data:image/svg+xml..."` for a real photo path the same way you did
on `index.html`.

## 7. Gallery → Message flow
The gallery page now has a hint above the photos ("tap any photo to read
the little quote behind it") and a "A Message For You →" button below the
grid that leads into `message.html`.

## 8. Photo next to the cake (surprise.html)
There's now a small round photo above the cake on the final reveal too —
swap it in via `id="reveal-photo"` in `surprise.html`, same as the others.

## 9. Gallery modal no longer loops
Clicking through photos with the arrows stops at the last photo and shows
a "That's all the little moments... A Message For You →" card instead of
repeating from photo 1. Going back (‹) from that card returns to the last
photo, and the first photo has no "previous" beyond it either.

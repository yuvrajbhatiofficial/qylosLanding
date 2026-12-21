# Qylos landing page

- `npm run dev` starts it, `npm run build` makes the site in `dist/`
- `PUBLIC_APP_URL` (see `.env.example`): once it is set, the buttons open the app's sign-up page and the waitlist form goes away
- Words shown on the page as examples: `src/lib/samples.ts`

## The film

The film is made with Remotion in `video/`, a small project of its own that is not part of the site.

```sh
cd video
npm install
npm run studio   # watch and change it
npm run render   # writes the films and posters to public/film
```

What happens and when is in `video/src/timeline.ts`. How the app looks is in `video/src/Film.tsx`.

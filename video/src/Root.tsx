import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./app.css";
import { Composition } from "remotion";
import { Film } from "./Film";
import { END } from "./timeline";

const FPS = 60;
/** Wide for computers and tablets, Tall for phones: the same film with a closer camera. */
export const Root = () => (
  <>
    <Composition id="Wide" component={Film} width={1920} height={1200} fps={FPS} durationInFrames={Math.round(END * FPS)} />
    <Composition id="Tall" component={Film} width={1080} height={1350} fps={FPS} durationInFrames={Math.round(END * FPS)} />
  </>
);

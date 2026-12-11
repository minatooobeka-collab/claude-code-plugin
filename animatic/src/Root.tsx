import { Composition } from "remotion";
import { Animatic, TOTAL_FRAMES } from "./Animatic";
import { Fight, FIGHT_FRAMES } from "./Fight";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Fight" component={Fight} durationInFrames={FIGHT_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Animatic" component={Animatic} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080} />
    </>
  );
};

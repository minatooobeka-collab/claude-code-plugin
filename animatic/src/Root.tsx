import { Composition } from "remotion";
import { Animatic, TOTAL_FRAMES } from "./Animatic";

export const RemotionRoot: React.FC = () => {
  return <Composition id="Animatic" component={Animatic} durationInFrames={TOTAL_FRAMES} fps={30} width={1920} height={1080} />;
};

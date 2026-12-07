import React from "react";
import { Composition } from "remotion";
import { Demo, DEMO_FRAMES } from "./demo/Demo";
import { PoseSheet, figures, sheetLib } from "./kit/PoseSheet";

export const Root: React.FC = () => <>
  <Composition id="Demo" component={Demo} durationInFrames={DEMO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="PoseSheet" component={PoseSheet} durationInFrames={Math.max(1, figures(sheetLib()).length)} fps={30} width={1080} height={1920} />
</>;

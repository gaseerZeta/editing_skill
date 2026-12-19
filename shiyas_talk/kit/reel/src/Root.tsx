import React from 'react';import {Composition} from 'remotion';import {Main} from './Main';import {TOTAL} from './lib';
export const Root:React.FC=()=><Composition id="Reel" component={Main} width={1080} height={1920} fps={30} durationInFrames={TOTAL}/>;

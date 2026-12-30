import React from 'react'
import { Composition } from 'remotion'
import { Film } from './Film'
import timeline from './timeline.json'

export const Root: React.FC = () => (
  <Composition id="GharKahani" component={Film} durationInFrames={timeline.total} fps={24} width={1280} height={720} />
)

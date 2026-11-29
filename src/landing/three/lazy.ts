import { lazy } from 'react';

// Each scene is split out so three.js only downloads when a 3D chapter approaches.
export const FingerprintScene = lazy(() => import('./FingerprintScene'));
export const PhoneScene = lazy(() => import('./PhoneScene'));
export const SphereScene = lazy(() => import('./SphereScene'));
export const EvidenceScene = lazy(() => import('./EvidenceScene'));
export const IndiaMapScene = lazy(() => import('./IndiaMapScene'));
export const TimelineRingScene = lazy(() => import('./TimelineRingScene'));

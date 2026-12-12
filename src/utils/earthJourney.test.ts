import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampProgress,
  computeCameraPoseAtProgress,
  getSceneIdAtProgress,
} from './earthJourney';

const LUC_LAT = 26.7352235;
const LUC_LNG = 55.8398091;

test('clampProgress clamps out-of-range and non-finite inputs', () => {
  assert.equal(clampProgress(-0.2), 0);
  assert.equal(clampProgress(1.8), 1);
  assert.equal(clampProgress(Number.NaN), 0);
});

test('scroll camera descends vertically from outer space straight into exact LUC Villa coordinates', () => {
  const space = computeCameraPoseAtProgress(0, LUC_LAT, LUC_LNG);
  const midEast = computeCameraPoseAtProgress(0.34, LUC_LAT, LUC_LNG);
  const gulf = computeCameraPoseAtProgress(0.52, LUC_LAT, LUC_LNG);
  const qeshm = computeCameraPoseAtProgress(0.68, LUC_LAT, LUC_LNG);
  const luc = computeCameraPoseAtProgress(0.85, LUC_LAT, LUC_LNG);
  const end = computeCameraPoseAtProgress(1.0, LUC_LAT, LUC_LNG);

  assert.ok(space.altitudeMeters > midEast.altitudeMeters);
  assert.ok(midEast.altitudeMeters > gulf.altitudeMeters);
  assert.ok(gulf.altitudeMeters > qeshm.altitudeMeters);
  assert.ok(qeshm.altitudeMeters > luc.altitudeMeters);
  assert.ok(luc.altitudeMeters > end.altitudeMeters);

  // Vertical nadir entry onto exact LUC coordinates
  assert.ok(qeshm.pitchDeg <= -88);
  assert.ok(luc.pitchDeg <= -88);
  assert.ok(end.pitchDeg <= -88);
  assert.ok(Math.abs(end.lat - LUC_LAT) < 0.0005);
  assert.ok(Math.abs(end.lng - LUC_LNG) < 0.0005);
});

test('clouds and night lights dissolve during descent before villa + LUC reveal appear', () => {
  const space = computeCameraPoseAtProgress(0, LUC_LAT, LUC_LNG);
  const qeshm = computeCameraPoseAtProgress(0.68, LUC_LAT, LUC_LNG);
  const luc = computeCameraPoseAtProgress(0.85, LUC_LAT, LUC_LNG);
  const end = computeCameraPoseAtProgress(1, LUC_LAT, LUC_LNG);

  assert.ok(space.cloudOpacity > 0.75);
  assert.ok(space.nightLightsOpacity > 0.85);
  assert.equal(qeshm.cloudOpacity, 0);
  assert.equal(qeshm.nightLightsOpacity, 0);
  assert.equal(luc.villaBlendOpacity, 0);
  assert.equal(end.villaBlendOpacity, 1);
  assert.equal(end.revealOpacity, 1);
});

test('getSceneIdAtProgress progresses through all 8 scroll scenes', () => {
  assert.equal(getSceneIdAtProgress(0.05), 'outer-space');
  assert.equal(getSceneIdAtProgress(0.22), 'approach-earth');
  assert.equal(getSceneIdAtProgress(0.4), 'middle-east');
  assert.equal(getSceneIdAtProgress(0.58), 'persian-gulf');
  assert.equal(getSceneIdAtProgress(0.74), 'qeshm-island');
  assert.equal(getSceneIdAtProgress(0.84), 'luc-location');
  assert.equal(getSceneIdAtProgress(0.92), 'villa-transition');
  assert.equal(getSceneIdAtProgress(0.98), 'luc-reveal');
});

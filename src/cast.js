// The recurring cast. "you" is the main character in every episode.
import * as THREE from 'three';
import { makePerson } from './people.js'; import { canvasTex } from './clay.js';
const plaid = () => canvasTex(128, 128, g => { g.fillStyle = '#e23b52'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,240,214,.8)'; for (const x of [16, 80]) { g.fillRect(x, 0, 12, 128); g.fillRect(0, x, 128, 12); } g.fillStyle = 'rgba(60,20,90,.5)'; for (const x of [48, 112]) { g.fillRect(x, 0, 5, 128); g.fillRect(0, x, 128, 5); } }, { repeat: [3, 3] });
export const CAST = {
  you: () => makePerson({ skin: '#d89c6c', lid: '#f4705a', rim: '#de5648', nose: '#e6a676', sclera: '#f2a596', iris: '#241009', hair: '#2b1813', hairType: 'curls', top: '#7fdcb8', pantsMap: plaid(), shoes: 'duck', chain: 'G', rest: { lid: .3, low: .22 } }),
  greg: () => makePerson({ skin: '#f3bd96', iris: '#2f9e5c', hair: '#c4562a', stache: true, brow: '#a84420', cap: '#19a59f', capText: ':)', top: '#4f7dff', hood: false, shortSleeve: true, apron: '#ff9a2e', tag: 'GREG', pants: '#2b2c55', shoes: '#33284f', seed: 8, rest: { lid: .52, low: .5 } }),
  granny: () => makePerson({ skin: '#8a5538', lid: '#b98cf0', iris: '#5a2c14', hair: '#efe9ff', hairType: 'perm', rollers: true, brow: '#cfc6e6', glasses: '#ff4f9a', top: '#9a63ee', hood: false, collar: '#e9d8ff', pearls: true, pants: '#ff8fbd', shoes: '#fff', lashes: true, size: .9, seed: 5, rest: { lid: .6, low: .5 } }),
  c1: () => makePerson({ skin: '#ffd0aa', iris: '#2f7fe0', hair: '#f3c13a', hairType: 'spikes', brow: '#c9942a', top: '#ff8a2b', pants: '#2b4a8f', shoes: '#ff4f6d', seed: 11, rest: { lid: .5 } }),
  c2: () => makePerson({ skin: '#6e4029', iris: '#4a2410', hair: '#1a1016', hairType: 'bun', brow: '#1a1016', top: '#ffd23c', pants: '#c23a86', shoes: '#fff', lashes: true, seed: 12, rest: { lid: .45 } }),
  c3: () => makePerson({ skin: '#e8a67c', iris: '#5d8a2a', hair: '#7a3a1c', beard: true, brow: '#6a3016', beanie: '#3f7be8', top: '#d8dbe8', pants: '#3a3358', shoes: '#e8a13a', seed: 13, rest: { lid: .48 } }),
  c4: () => makePerson({ skin: '#f6c7a0', iris: '#23a3a0', hair: '#e2452a', hairType: 'curls', brow: '#b93016', glasses: '#2bb6d9', top: '#4d7dff', pants: '#f0d9b0', shoes: '#fff', seed: 14, rest: { lid: .55 } }),
  c5: () => makePerson({ skin: '#a8683f', iris: '#3a1c0c', hair: '#1c1218', brow: '#1c1218', cap: '#7a3ff0', capText: 'Z', beard: true, top: '#ff5b8d', pants: '#25305c', shoes: '#ffd23c', seed: 15, rest: { lid: .42 } }),
};

/**
 * Satu WebGLRenderer bersama (agents.md §4). Kanvasnya dipindahkan ke wadah
 * scene yang sedang tampil. Pixel ratio maks. 1,5, tanpa post-processing.
 */
import { WebGLRenderer } from 'three';

let renderer: WebGLRenderer | null = null;

export function getRenderer(): WebGLRenderer {
  if (!renderer) {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
  }
  return renderer;
}

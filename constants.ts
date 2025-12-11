import * as THREE from 'three';

// Palette
export const COLORS = {
  EMERALD_DEEP: "#00281F",
  EMERALD_VIBRANT: "#006B4D",
  GOLD_METALLIC: "#D4AF37",
  GOLD_HIGHLIGHT: "#F9E29C",
  RED_VELVET: "#8A0B0B", // Deep rich red
  SILVER_ACCENT: "#E5E7EB", // Soft silver
  BACKGROUND: "#010805",
  RIBBON_RED: "#C41E3A",
  GIFT_WRAP_1: "#004225", // Dark Green
  GIFT_WRAP_2: "#2B2B2B", // Onyx
};

// Configuration
export const CONFIG = {
  NEEDLE_COUNT: 4000,
  BAUBLE_COUNT: 300,   // Round ornaments
  STAR_COUNT: 100,     // Sharp crystal ornaments
  GIFT_COUNT: 40,      // Boxes at the bottom
  BOW_COUNT: 80,       // Ribbon knots
  TREE_HEIGHT: 12,
  TREE_RADIUS: 5.5,
  SCATTER_RADIUS: 25,
};

// Materials
export const GOLD_MATERIAL_PROPS = {
  color: new THREE.Color(COLORS.GOLD_METALLIC),
  emissive: new THREE.Color(COLORS.GOLD_HIGHLIGHT).multiplyScalar(0.2),
  metalness: 1,
  roughness: 0.15,
};

export const EMERALD_MATERIAL_PROPS = {
  color: new THREE.Color(COLORS.EMERALD_VIBRANT),
  emissive: new THREE.Color(COLORS.EMERALD_DEEP).multiplyScalar(0.1),
  metalness: 0.3,
  roughness: 0.4,
};

export const VELVET_MATERIAL_PROPS = {
  color: new THREE.Color(COLORS.RED_VELVET),
  emissive: new THREE.Color(COLORS.RED_VELVET).multiplyScalar(0.1),
  metalness: 0.6,
  roughness: 0.25,
};
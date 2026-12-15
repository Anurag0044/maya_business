"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Mic, Volume2, VolumeX } from "lucide-react";

interface VoiceLanguage {
  code: string;
  name: string;
  native: string;
  greeting: string;
  audio: string;
  glyph: string;
  accent: string;
  primary: string;
  secondary: string;
}

const VOICE_LANGUAGES: VoiceLanguage[] = [
  {
    code: "EN",
    name: "English",
    native: "English",
    greeting: "Hi, I'm Maya. How can I help you today?",
    audio: "/Voice/Eng/ElevenLabs_2026-12-15T07_42_49_Samara X - Smooth Classy British_pvc_s71_sim75_v4.mp3",
    glyph: "Aa",
    accent: "rgba(56, 189, 248, 0.24)",
    primary: "#38BDF8",
    secondary: "#F59E0B",
  },
  {
    code: "HI",
    name: "Hindi",
    native: "हिन्दी",
    greeting: "नमस्ते, मैं माया हूँ। आज मैं आपकी कैसे मदद कर सकती हूँ?",
    audio: "/Voice/Hi/ElevenLabs_2026-12-15T07_47_36_Monika Sogam - Premium Hindi Commercial_pvc_s71_sim75_v4.mp3",
    glyph: "अ",
    accent: "rgba(245, 158, 11, 0.24)",
    primary: "#F59E0B",
    secondary: "#38BDF8",
  },
  {
    code: "MR",
    name: "Marathi",
    native: "मराठी",
    greeting: "नमस्कार, मी माया आहे. आज मी तुम्हाला कशी मदत करू शकते?",
    audio: "/Voice/Mr/ElevenLabs_2026-12-15T07_49_09_Anika - Marathi Customer Care Agent_pvc_s71_sim75_v4.mp3",
    glyph: "म",
    accent: "rgba(96, 165, 250, 0.24)",
    primary: "#60A5FA",
    secondary: "#FBBF24",
  },
  {
    code: "TA",
    name: "Tamil",
    native: "தமிழ்",
    greeting: "வணக்கம், நான் மாயா. இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
    audio: "/Voice/Ta/ElevenLabs_2026-12-15T07_51_27_Madhura P - Clear, Friendly Educator_pvc_s71_sim75_v4.mp3",
    glyph: "த",
    accent: "rgba(45, 212, 191, 0.24)",
    primary: "#2DD4BF",
    secondary: "#F59E0B",
  },
  {
    code: "TE",
    name: "Telugu",
    native: "తెలుగు",
    greeting: "నమస్కారం, నేను మాయ. ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?",
    audio: "/Voice/Te/ElevenLabs_2026-12-15T07_53_17_Nithya A - Soft, Emotional Narrator_pvc_s71_sim75_v4.mp3",
    glyph: "తె",
    accent: "rgba(129, 140, 248, 0.24)",
    primary: "#818CF8",
    secondary: "#38BDF8",
  },
  {
    code: "BN",
    name: "Bengali",
    native: "বাংলা",
    greeting: "নমস্কার, আমি মায়া। আজ আপনাকে কীভাবে সাহায্য করতে পারি?",
    audio: "/Voice/Bn/ElevenLabs_2026-12-15T07_54_52_Niharika - Energetic Bengali Creator_pvc_s71_sim75_v4.mp3",
    glyph: "অ",
    accent: "rgba(251, 191, 36, 0.24)",
    primary: "#FBBF24",
    secondary: "#38BDF8",
  },
  {
    code: "GU",
    name: "Gujarati",
    native: "ગુજરાતી",
    greeting: "નમસ્તે, હું માયા છું. આજે હું તમને કેવી રીતે મદદ કરી શકું?",
    audio: "/Voice/Gu/ElevenLabs_2026-12-15T07_56_43_Reshma - Expressive Calm Friend_pvc_s71_sim75_v4.mp3",
    glyph: "ગુ",
    accent: "rgba(103, 232, 249, 0.24)",
    primary: "#67E8F9",
    secondary: "#60A5FA",
  },
  {
    code: "KN",
    name: "Kannada",
    native: "ಕನ್ನಡ",
    greeting: "ನಮಸ್ಕಾರ, ನಾನು ಮಾಯಾ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    audio: "/Voice/Kn/ElevenLabs_2026-12-15T07_58_02_Aisiri - Friendly Kannada Customer Care_pvc_s71_sim75_v4.mp3",
    glyph: "ಕ",
    accent: "rgba(251, 146, 60, 0.24)",
    primary: "#FB923C",
    secondary: "#60A5FA",
  },
];

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec4 uAudio;      // x: level, y: bass, z: mid (vocals), w: high (air/consonants)
uniform float uAudioPhase; // continuous vocal-modulated phase accumulator

mat2 rot2D(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Precision Minimal 4-Point & 8-Point Star Glint (Delicate, crisp optical facet shimmer)
float masterStarGlint(vec2 p, vec2 center, float rayLength, float rayThickness, float intensity) {
  vec2 d = p - center;
  float dist = length(d);
  if (dist > rayLength * 1.5 || intensity <= 0.005) return 0.0;
  
  // Crisp, bright diamond pinpoint core - zero blurry fog
  float core = exp(-dist * 240.0) * 1.35;
  
  // Razor-thin needle spikes
  float spikeX = exp(-abs(d.y) * rayThickness) * pow(max(0.0, 1.0 - abs(d.x) / rayLength), 2.0);
  float spikeY = exp(-abs(d.x) * rayThickness) * pow(max(0.0, 1.0 - abs(d.y) / rayLength), 2.0);
  
  // Delicate diagonal micro rays
  vec2 diag = rot2D(0.785398) * d;
  float diagLen = rayLength * 0.50;
  float diagX = exp(-abs(diag.y) * (rayThickness * 1.2)) * pow(max(0.0, 1.0 - abs(diag.x) / diagLen), 2.2);
  float diagY = exp(-abs(diag.x) * (rayThickness * 1.2)) * pow(max(0.0, 1.0 - abs(diag.y) / diagLen), 2.2);
  float diagSpikes = (diagX + diagY) * 0.22;
  
  return (core + (spikeX + spikeY) * 0.50 + diagSpikes) * intensity;
}

// Precision Micro 4-Point Glitter Star (Visible, crisp needle diamond)
float microGlitterStar(vec2 p, vec2 center, float rayLength, float twinkle) {
  vec2 d = p - center;
  float dist = length(d);
  if (dist > rayLength * 1.4 || twinkle <= 0.005) return 0.0;
  
  // Sharp bright pinpoint core
  float core = exp(-dist * 250.0) * 1.10;
  
  // Razor-thin needle spikes
  float spikeX = exp(-abs(d.y) * 300.0) * pow(max(0.0, 1.0 - abs(d.x) / rayLength), 2.0);
  float spikeY = exp(-abs(d.x) * 300.0) * pow(max(0.0, 1.0 - abs(d.y) / rayLength), 2.0);
  
  return (core + (spikeX + spikeY) * 0.40) * twinkle;
}

// Fine micro point (visible diamond dust pinpoint fleck)
float microPoint(vec2 p, vec2 center, float twinkle) {
  vec2 d = p - center;
  float dist = length(d);
  if (dist > 0.022 || twinkle <= 0.005) return 0.0;
  return exp(-dist * 250.0) * 0.90 * twinkle;
}

// =========================================================================
// 3D HYDRODYNAMIC ORBITAL PHYSICS (Tilted Axis, Fluid Swirl & Perspective)
// =========================================================================

// 3D rotation around an inclined axis aligned with the blob's diagonal caustic roll
vec3 computeFluidOrbit3D(vec3 pos0, float spin) {
  // Axial tilt aligning orbital plane with the diagonal amber caustic ribbon (~24 degrees)
  float tilt = 0.42;
  float ct = cos(tilt), st = sin(tilt);
  
  // Consistent radial poise strictly confined inside the inner blob, scaling smoothly with voice intensity
  float radialPoise = 0.74 + uAudio.x * 0.14;
  vec3 vocalPos = vec3(pos0.xy * radialPoise, pos0.z * (0.76 + uAudio.x * 0.12));

  // 1. Tilt initial coordinate into the blob's internal fluid plane
  vec3 pTilted = vec3(vocalPos.x, ct * vocalPos.y - st * vocalPos.z, st * vocalPos.y + ct * vocalPos.z);
  
  // 2. Fluid differential rotation (particles closer to core have slight fluid drag)
  float rDist = length(pTilted.xz);
  float orbitalSpin = spin * (0.94 + 0.12 * clamp(rDist * 3.0, 0.0, 1.0));
  
  // 3. 360-degree rotation around the inclined axis
  float cs = cos(orbitalSpin), ss = sin(orbitalSpin);
  vec3 pRot = vec3(cs * pTilted.x + ss * pTilted.z, pTilted.y, -ss * pTilted.x + cs * pTilted.z);
  
  // 4. Consistent hydrodynamic glide (zero erratic wobble)
  float wave = sin(orbitalSpin * 2.0 + uTime * 0.45) * 0.008;
  pRot.y += wave;
  pRot.x += cos(orbitalSpin * 2.0 + uTime * 0.45) * 0.004;
  
  // 5. Restore back to camera view space
  return vec3(pRot.x, ct * pRot.y + st * pRot.z, -st * pRot.y + ct * pRot.z);
}

// 3D Perspective Projection with Spherical Glass Dome Curvature & Parallax
vec2 projectFluidToScreen(vec3 gpos) {
  // True camera perspective parallax: closer points (+Z) expand; deeper points (-Z) contract
  float perspective = 1.0 / (1.0 - gpos.z * 0.36);
  // Spherical optical glass dome refraction: slight outward lens curvature toward apex
  float domeRefract = 1.0 + max(0.0, gpos.z) * 0.08;
  return gpos.xy * perspective * domeRefract;
}

// 3D Orbiting Micro-Glitter 4-Point Star with physically grounded optics
float microGlitterStar3D(vec2 screenP, vec3 pos0, float spin, float rayLength, float twinkle) {
  vec3 gpos = computeFluidOrbit3D(pos0, spin);
  vec2 projP = projectFluidToScreen(gpos);
  
  // Physical depth attenuation (Beer-Lambert optical absorption in obsidian glass)
  float frontFac = smoothstep(-0.28, 0.14, gpos.z);
  
  // Physical light glint: flare when rotating through the overhead studio light vector
  vec3 lightDir = normalize(vec3(0.08, 0.94, 0.34));
  vec3 starNorm = normalize(vec3(gpos.xy * 1.6, max(gpos.z + 0.12, 0.05)));
  float lightStrike = pow(max(dot(starNorm, lightDir), 0.0), 3.8);
  
  // Dynamic twinkle combines periodic scintillation, physical light glint, and smooth vocal luminance
  float vocalSpark = uAudio.z * 0.55 + uAudio.w * 0.35 + uAudio.x * 0.20;
  float tw = (twinkle * (0.60 + vocalSpark) + lightStrike * (0.70 + uAudio.x * 0.30)) * mix(0.14, 1.0, frontFac);
  float len = rayLength * mix(0.70, 1.15, frontFac) * (1.0 + uAudio.z * 0.36 + uAudio.x * 0.14);
  
  return microGlitterStar(screenP, projP, len, tw);
}

// 3D Orbiting Micro Diamond Dust Point with depth absorption
float microPoint3D(vec2 screenP, vec3 pos0, float spin, float twinkle) {
  vec3 gpos = computeFluidOrbit3D(pos0, spin);
  vec2 projP = projectFluidToScreen(gpos);
  
  float frontFac = smoothstep(-0.28, 0.14, gpos.z);
  float dustPulse = 1.0 + uAudio.w * 0.75 + uAudio.x * 0.28;
  return microPoint(screenP, projP, twinkle * dustPulse * mix(0.14, 1.0, frontFac));
}

// 3D Master Diffraction Star Glint on rotating crystal facets with directional flare
float starGlint3D(vec2 screenP, vec3 pos0, float spin, float rayLength, float intensity) {
  vec3 gpos = computeFluidOrbit3D(pos0, spin);
  vec2 projP = projectFluidToScreen(gpos);
  
  float frontFac = smoothstep(-0.06, 0.20, gpos.z);
  if (frontFac <= 0.001) return 0.0;
  
  // Directional facet flare matching overhead studio lighting
  vec3 lightDir = normalize(vec3(0.08, 0.94, 0.34));
  vec3 facetNorm = normalize(vec3(gpos.xy * 1.8, max(gpos.z, 0.05)));
  float flare = pow(max(dot(facetNorm, lightDir), 0.0), 3.5);
  float vocalRayScale = 1.0 + uAudio.x * 0.42 + uAudio.y * 0.18;
  float vocalGlow = 1.0 + uAudio.x * 0.50 + uAudio.y * 0.28;
  
  return masterStarGlint(screenP, projP, rayLength * (0.80 + 0.25 * frontFac) * vocalRayScale, 280.0, intensity * vocalGlow * frontFac * (0.50 + 0.70 * flare));
}

// Premium scintillation twinkle curve (crisp diamond pulse)
float starTwinkle(float t, float freq, float phase) {
  float s = 0.5 + 0.5 * sin(t * freq + phase);
  return 0.15 + 0.85 * pow(s, 2.4);
}

float dustTwinkle(float t, float freq, float phase) {
  float s = 0.5 + 0.5 * sin(t * freq + phase);
  return 0.12 + 0.75 * pow(s, 2.0);
}

void main() {
  // Centered normalized coordinates
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  
  // Refined compact luxury scale: sits gracefully centered with generous breathing room
  vec2 p = uv * 2.38;
  
  float t = uTime * 0.60;
  // Smooth continuous forward orbital spin with gentle vocal acceleration
  float spinAngle = uTime * 0.48 + uAudioPhase * 0.16;
  
  // =========================================================================
  // 1. ORGANIC BREATHING & FOUR-LOBED SILHOUETTE (Exact Original Shape Preserved)
  // =========================================================================
  float breath = 1.0 + sin(t * 1.15) * 0.012 + uAudio.x * 0.014;
  vec2 bp = p / breath;
  
  float r = length(bp);
  float phi = atan(bp.y, bp.x);
  
  // Four organic lobes pointing North, East, South, West: cos(4.0 * phi)
  float lobe4 = cos(4.0 * phi);
  float undulate = sin(phi * 4.0 + t * 0.65) * 0.008;
  
  // Outer crystal boundary radius (Exact original 4-lobed blob shape):
  float R_lobe = 0.540 + 0.088 * lobe4 + undulate;
  
  // Crisp perimeter mask: strictly bounds ribbons and glitters INSIDE the 4-lobed blob silhouette
  float insideBlob = smoothstep(R_lobe + 0.003, R_lobe - 0.018, r);
  
  // 3D Glass Dome Geometry across the 4-lobed crystal:
  float normDist = clamp(r / max(R_lobe, 0.001), 0.0, 1.0);
  // Strict inner-core star boundary: stars stay smoothly inside the inner blob
  float insideInnerBlob = smoothstep(0.70, 0.46, normDist);
  float domeZ = sqrt(max(0.0, 1.0 - normDist * normDist));
  float Z = domeZ * R_lobe;
  
  // 3D spherical horizontal longitude across the dome (spinning left-to-right around vertical axis):
  float phiY = atan(bp.x, max(Z, 0.001));
  float spinPhi = phiY - spinAngle;
  
  // Diagonal weight isolating warm amber along 3D ribbon rolling left-to-right across the blob
  float diagAngle = spinPhi - (bp.y / R_lobe) * 1.25 - 0.785398;
  float diagWeight = pow(max(cos(diagAngle), 0.0), 1.9) +
                     pow(max(cos(diagAngle - 3.14159), 0.0), 1.9);
  diagWeight = clamp(diagWeight * 1.35, 0.0, 1.0);
  
  // Secondary orthogonal weight for electric cyan lobes
  float cyanWeight = pow(max(cos(spinPhi * 2.0), 0.0), 1.8);
  
  // =========================================================================
  // 2. LAYERED GEM GLASS CAUSTIC RIBBONS (Kept strictly inside 4-lobed blob silhouette)
  // =========================================================================
  
  // Layer A: Outer Glass Shell & Specular Lip (Tucked inside the blob perimeter)
  float distA = abs(r - (R_lobe - 0.012));
  
  // Layer B: Sweeping Diagonal Warm Amber Caustic Ribbon (rolling in 3D left-to-right)
  
  // Layer C: Secondary Translucent Sapphire Silk Veil (Soft diffused inside 4 lobes)
  float waveC = cos(spinPhi * 4.0 - t * 0.60 + 1.2) * 0.024;
  float distC = abs(normDist - (0.58 + waveC * 0.5));
  
  // Layer D & E: Symmetrical Top & Bottom Caustic Glass Folds (Organic 4-lobed contours)
  float distTopGlass = abs(normDist - (0.85 + 0.02 * sin(spinPhi * 2.0 - 1.5708)));
  float distBotGlass = abs(normDist - (0.85 - 0.02 * sin(spinPhi * 2.0 - 1.5708)));
  
  // =========================================================================
  // 3. COLOR PALETTES (Authentic Electric Sapphire & Warm Incandescent Gold)
  // =========================================================================
  vec3 whiteCore  = vec3(1.00, 1.00, 1.00); // White-hot specular core
  vec3 cyanNeon   = vec3(0.25, 0.82, 1.00); // Electric pure cyan (#38BDF8)
  vec3 cyanAzure  = vec3(0.12, 0.48, 0.98); // Royal azure sapphire (#2563EB)
  vec3 cyanDeep   = vec3(0.04, 0.16, 0.55); // Deep cobalt glass depth
  vec3 cyanMist   = vec3(0.18, 0.55, 0.88); // Translucent blue veil
  
  vec3 goldCore   = vec3(1.00, 0.98, 0.92); // Incandescent golden white
  vec3 goldAmber  = vec3(1.00, 0.74, 0.28); // Rich golden amber (#F59E0B)
  vec3 goldOrange = vec3(0.96, 0.42, 0.08); // Tangerine fire fringe (#EA580C)
  vec3 goldSmoke  = vec3(0.55, 0.25, 0.06); // Smoky bronze glass depth
  
  vec3 color = vec3(0.0);
  
  // =========================================================================
  // 4. PHYSICAL 3D GLASS DOME GEOMETRY & VOLUMETRIC OPTICS
  // =========================================================================
  // Continuous smooth dome normal across the entire 4-lobed volume:
  vec2 nXY = (bp / max(r, 0.001)) * normDist;
  vec3 N = normalize(vec3(nXY, domeZ * 0.92 + 0.08));
  
  // Optical Fresnel Reflection (grazing-angle glass luminosity towards outer lobe boundary):
  float fresnel = pow(1.0 - max(N.z, 0.0), 2.4);
  
  // Overhead Studio Light Source (Fixed overhead in world space):
  vec3 lightTop = normalize(vec3(0.08, 0.94, 0.34));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfTop = normalize(lightTop + viewDir);
  
  // Specular Glass Sheen from Top (Clean polished glass highlights):
  float specTight = pow(max(dot(N, halfTop), 0.0), 38.0);
  float specSoft = pow(max(dot(N, halfTop), 0.0), 9.0);
  
  // Prismatic Chromatic Separation on Top Glass Highlights:
  float specR = pow(max(dot(N, normalize(vec3(0.08, 0.95, 0.32))), 0.0), 36.0);
  float specG = specTight;
  float specB = pow(max(dot(N, normalize(vec3(0.08, 0.93, 0.36))), 0.0), 40.0);
  vec3 prismSpec = vec3(specR, specG, specB);
  
  float topSheenMask = smoothstep(-0.04, 0.32, bp.y) * insideBlob;
  vec3 glassTopGlaze = (mix(prismSpec * cyanNeon, whiteCore, 0.65) * specTight * 1.25 + 
                        cyanNeon * specSoft * 0.38) * topSheenMask;
  
  // Glass volumetric absorption & smoky tint (richer, deeper optical body)
  vec3 glassBodyColor = mix(cyanDeep * 0.25 + cyanMist * 0.08, goldSmoke * 0.28 + goldAmber * 0.08, diagWeight * 0.65);
  // Internal caustics wave draped across glass body (conforming to 4-lobed geometry)
  float internalCausticWave = pow(max(0.0, sin(spinPhi * 2.0 - t * 0.65 + normDist * 4.0)), 4.0) * 0.08;
  glassBodyColor += mix(cyanNeon, goldAmber, diagWeight) * internalCausticWave;
  // Blend with physical Fresnel rim brightening (subtle liquid glass sheen):
  glassBodyColor += mix(cyanNeon, goldAmber, diagWeight) * (fresnel * 0.28);
  color += glassBodyColor * insideBlob * 0.30;
  
  // =========================================================================
  // 5. CAUSTIC RIBBONS WITH CHROMATIC PRISM DISPERSION (Inside Blob Volume)
  // =========================================================================
  
  // --- Layer A: Outer Boundary Specular Crest & Glass Wall (Outer 4-Lobed Contour) ---
  float crestR = pow(clamp(1.0 - abs(r * 1.008 - (R_lobe - 0.012)) * 38.0, 0.0, 1.0), 4.0);
  float crestG = pow(clamp(1.0 - distA * 38.0, 0.0, 1.0), 4.0);
  float crestB = pow(clamp(1.0 - abs(r * 0.992 - (R_lobe - 0.012)) * 38.0, 0.0, 1.0), 4.0);
  vec3 prismCrestA = vec3(crestR, crestG, crestB) * 1.7;
  
  float glowA_diff = exp(-distA * 28.0) * 0.35;
  vec3 colA_base = mix(mix(cyanAzure, cyanNeon, 0.75), mix(goldOrange, goldAmber, 0.65), diagWeight * 0.45);
  color += (colA_base * glowA_diff + prismCrestA * 0.65) * insideBlob;
  
  // --- Layer B: Diagonal Warm Amber Caustic Ribbon (rolling in 3D across 4-lobed dome) ---
  float ribbonDist = abs(sin(diagAngle * 0.5));
  float glowB_diff = exp(-ribbonDist * ribbonDist * 12.0) * 0.22 * (0.6 + 0.4 * domeZ);
  vec3 colB_warm = mix(goldOrange, goldAmber, 0.85);
  vec3 colB_cool = cyanDeep * 0.6 + cyanNeon * 0.3;
  vec3 colB = mix(colB_cool, colB_warm, diagWeight);
  color += colB * glowB_diff * (0.40 + 0.60 * diagWeight) * insideBlob;
            
  // --- Layer C: Translucent Sapphire Silk Veil (Soft diffused across 4 lobes) ---
  float glowC_diff = exp(-distC * 10.0) * 0.14;
  vec3 colC = mix(cyanAzure, cyanNeon, 0.72);
  color += colC * glowC_diff * insideBlob;
  
  // --- Layer D (Top Glass Dome Meniscus): Soft Volumetric Glass Veil ---
  float topGlassMask = smoothstep(0.04, 0.30, bp.y) * insideBlob;
  float glowTopDiff = exp(-distTopGlass * 12.0) * 0.22;
  vec3 colTopFold = mix(cyanAzure, cyanNeon, 0.85);
  vec3 topGlassLayer = colTopFold * glowTopDiff * topGlassMask;
  color += topGlassLayer * 0.70;
  
  // --- Layer E (Bottom Glass Veil): Soft Lower Glass Veil ---
  float botGlassMask = smoothstep(-0.04, -0.30, bp.y) * insideBlob;
  float glowBotDiff = exp(-distBotGlass * 12.0) * 0.18;
  vec3 colBotFold = mix(cyanDeep, cyanAzure, 0.75);
  vec3 botGlassLayer = colBotFold * glowBotDiff * botGlassMask;
  color += botGlassLayer * 0.55;
  
  // Apply Top-Down Studio Glass Specular Glaze:
  color += glassTopGlaze * 0.75;
  
  // Subtle facet shimmer travelling gently along the 4-lobed glass body
  float shimmer = pow(max(0.0, sin(spinPhi * 2.0 - t * 0.65 + normDist * 3.0)), 6.0) * 0.15;
  vec3 shimmerCol = mix(cyanNeon, goldAmber, diagWeight);
  color += shimmerCol * shimmer * insideBlob;
  
  // Deep liquid glass center: rich obsidian sapphire & dark cognac bronze absorption
  vec3 liquidSapphire = vec3(0.0006, 0.004, 0.016); // Deep midnight obsidian sapphire
  vec3 liquidBronze   = vec3(0.008, 0.003, 0.0008); // Smoky dark espresso cognac
  vec3 liqBase = mix(liquidSapphire, liquidBronze, diagWeight * 0.75);
  
  // Optical core depth: smooth volumetric 3D dome depth (conforms organically to 4 lobes, zero circular outline)
  float coreDepth = pow(domeZ, 2.0);
  color = mix(color, color * 0.35 + liqBase * 0.30, coreDepth * 0.65);
  
  // =========================================================================
  // 6. MINIMAL COOL DIAMOND DUST & MICRO-FACET SHIMMER (Whisper-Soft Luxury)
  // =========================================================================
  // Exclusively cool, icy diamond & platinum palette (Zero warm/amber tint)
  vec3 starDiamond   = vec3(1.00, 1.00, 1.00); // Pure diamond white
  vec3 starIceCyan   = vec3(0.40, 0.85, 1.00); // Electric ice cyan
  vec3 starPlatinum  = vec3(0.88, 0.94, 1.00); // Cool silver platinum
  vec3 starSoftAzure = vec3(0.35, 0.68, 1.00); // Soft sapphire
  vec3 starFrostBlue = vec3(0.65, 0.86, 1.00); // Pale arctic frost
  vec3 starGlacier   = vec3(0.78, 0.94, 1.00); // Pristine glacier crystalline
  
  // TIER 1: 20 3D ORBITING MICRO-STARS (Crisp, visible needle-diamond sparkle)
  color += starDiamond   * microGlitterStar3D(bp, vec3( 0.16,  0.12,  0.14) + vec3(sin(t * 0.6 + 0.0), cos(t * 0.7 + 0.0), sin(t * 0.8 + 0.0)) * 0.002, spinAngle, 0.024, starTwinkle(t, 1.5, 0.0)) * insideInnerBlob;
  color += starIceCyan   * microGlitterStar3D(bp, vec3( 0.24, -0.14,  0.08) + vec3(sin(t * 0.7 + 1.5), cos(t * 0.8 + 2.3), sin(t * 0.9 + 3.7)) * 0.002, spinAngle, 0.022, starTwinkle(t, 1.8, 1.1)) * insideInnerBlob;
  color += starGlacier   * microGlitterStar3D(bp, vec3( 0.10, -0.22,  0.18) + vec3(sin(t * 0.8 + 3.0), cos(t * 0.9 + 4.6), sin(t * 1.0 + 1.1)) * 0.002, spinAngle, 0.025, starTwinkle(t, 2.1, 2.2)) * insideInnerBlob;
  color += starPlatinum  * microGlitterStar3D(bp, vec3(-0.06,  0.22,  0.12) + vec3(sin(t * 0.6 + 4.5), cos(t * 0.9 + 0.6), sin(t * 0.8 + 4.8)) * 0.002, spinAngle, 0.020, starTwinkle(t, 1.6, 3.3)) * insideInnerBlob;
  color += starSoftAzure * microGlitterStar3D(bp, vec3(-0.22,  0.10,  0.15) + vec3(sin(t * 0.7 + 6.0), cos(t * 0.7 + 2.9), sin(t * 0.9 + 2.2)) * 0.002, spinAngle, 0.026, starTwinkle(t, 1.9, 4.4)) * insideInnerBlob;
  color += starDiamond   * microGlitterStar3D(bp, vec3(-0.18, -0.16,  0.10) + vec3(sin(t * 0.8 + 1.2), cos(t * 0.8 + 5.2), sin(t * 1.0 + 5.9)) * 0.002, spinAngle, 0.022, starTwinkle(t, 2.3, 5.5)) * insideInnerBlob;
  color += starIceCyan   * microGlitterStar3D(bp, vec3(-0.12,  0.02,  0.26) + vec3(sin(t * 0.6 + 2.7), cos(t * 0.9 + 1.2), sin(t * 0.8 + 3.4)) * 0.002, spinAngle, 0.024, starTwinkle(t, 1.7, 6.6)) * insideInnerBlob;
  color += starFrostBlue * microGlitterStar3D(bp, vec3( 0.05,  0.18, -0.12) + vec3(sin(t * 0.7 + 4.2), cos(t * 0.9 + 3.5), sin(t * 0.9 + 0.8)) * 0.002, spinAngle, 0.021, starTwinkle(t, 2.0, 7.7)) * insideInnerBlob;
  color += starGlacier   * microGlitterStar3D(bp, vec3( 0.20, -0.06, -0.16) + vec3(sin(t * 0.8 + 5.7), cos(t * 0.7 + 5.8), sin(t * 1.0 + 4.5)) * 0.002, spinAngle, 0.023, starTwinkle(t, 1.6, 8.8)) * insideInnerBlob;
  color += starDiamond   * microGlitterStar3D(bp, vec3( 0.12,  0.22, -0.10) + vec3(sin(t * 0.6 + 0.9), cos(t * 0.8 + 1.9), sin(t * 0.8 + 1.9)) * 0.002, spinAngle, 0.025, starTwinkle(t, 2.2, 9.9)) * insideInnerBlob;
  color += starPlatinum  * microGlitterStar3D(bp, vec3(-0.16, -0.12, -0.14) + vec3(sin(t * 0.7 + 2.4), cos(t * 0.9 + 4.2), sin(t * 0.9 + 5.6)) * 0.002, spinAngle, 0.022, starTwinkle(t, 1.8, 11.0)) * insideInnerBlob;
  color += starSoftAzure * microGlitterStar3D(bp, vec3(-0.08,  0.16, -0.22) + vec3(sin(t * 0.8 + 3.9), cos(t * 0.9 + 0.2), sin(t * 1.0 + 3.0)) * 0.002, spinAngle, 0.024, starTwinkle(t, 2.1, 12.1)) * insideInnerBlob;
  color += starDiamond   * microGlitterStar3D(bp, vec3( 0.02, -0.12,  0.22) + vec3(sin(t * 0.6 + 1.7), cos(t * 0.7 + 3.2), sin(t * 0.8 + 2.1)) * 0.002, spinAngle, 0.023, starTwinkle(t, 1.7, 13.2)) * insideInnerBlob;
  color += starIceCyan   * microGlitterStar3D(bp, vec3(-0.14,  0.22,  0.06) + vec3(sin(t * 0.7 + 3.1), cos(t * 0.8 + 0.9), sin(t * 0.9 + 4.5)) * 0.002, spinAngle, 0.021, starTwinkle(t, 2.0, 14.3)) * insideInnerBlob;
  color += starPlatinum  * microGlitterStar3D(bp, vec3( 0.22,  0.08, -0.05) + vec3(sin(t * 0.8 + 4.6), cos(t * 0.9 + 5.1), sin(t * 1.0 + 1.8)) * 0.002, spinAngle, 0.025, starTwinkle(t, 1.9, 15.4)) * insideInnerBlob;
  color += starGlacier   * microGlitterStar3D(bp, vec3(-0.25, -0.04,  0.08) + vec3(sin(t * 0.6 + 5.8), cos(t * 0.9 + 2.7), sin(t * 0.8 + 3.9)) * 0.002, spinAngle, 0.022, starTwinkle(t, 2.2, 16.5)) * insideInnerBlob;
  color += starFrostBlue * microGlitterStar3D(bp, vec3( 0.08, -0.18, -0.15) + vec3(sin(t * 0.7 + 0.5), cos(t * 0.7 + 4.1), sin(t * 0.9 + 0.6)) * 0.002, spinAngle, 0.024, starTwinkle(t, 1.6, 17.6)) * insideInnerBlob;
  color += starDiamond   * microGlitterStar3D(bp, vec3(-0.04, -0.22, -0.08) + vec3(sin(t * 0.8 + 2.0), cos(t * 0.8 + 1.4), sin(t * 1.0 + 5.2)) * 0.002, spinAngle, 0.021, starTwinkle(t, 2.4, 18.7)) * insideInnerBlob;
  color += starIceCyan   * microGlitterStar3D(bp, vec3( 0.15, -0.20,  0.10) + vec3(sin(t * 0.6 + 3.8), cos(t * 0.9 + 3.6), sin(t * 0.8 + 2.8)) * 0.002, spinAngle, 0.023, starTwinkle(t, 1.8, 19.8)) * insideInnerBlob;
  color += starPlatinum  * microGlitterStar3D(bp, vec3(-0.10,  0.08, -0.18) + vec3(sin(t * 0.7 + 5.3), cos(t * 0.9 + 5.8), sin(t * 0.9 + 4.1)) * 0.002, spinAngle, 0.022, starTwinkle(t, 2.1, 20.9)) * insideInnerBlob;

  // TIER 2: 22 SUSPENDED MICRO DIAMOND FLECK PINPOINTS (Fine luxury depth)
  color += starIceCyan   * microPoint3D(bp, vec3( 0.12,  0.22,  0.05) + vec3(cos(t * 0.7 + 0.0), sin(t * 0.8 + 0.0), cos(t * 0.6 + 0.0)) * 0.002, spinAngle, dustTwinkle(t, 1.6, 0.0)) * insideInnerBlob;
  color += starPlatinum  * microPoint3D(bp, vec3( 0.18,  0.04,  0.12) + vec3(cos(t * 0.8 + 1.9), sin(t * 0.9 + 3.1), cos(t * 0.7 + 4.5)) * 0.002, spinAngle, dustTwinkle(t, 1.9, 1.2)) * insideInnerBlob;
  color += starGlacier   * microPoint3D(bp, vec3( 0.14, -0.20,  0.06) + vec3(cos(t * 0.9 + 3.8), sin(t * 1.0 + 6.2), cos(t * 0.8 + 2.7)) * 0.002, spinAngle, dustTwinkle(t, 2.2, 2.4)) * insideInnerBlob;
  color += starDiamond   * microPoint3D(bp, vec3( 0.02, -0.15,  0.18) + vec3(cos(t * 0.7 + 5.7), sin(t * 1.0 + 3.0), cos(t * 0.6 + 0.9)) * 0.002, spinAngle, dustTwinkle(t, 1.7, 3.6)) * insideInnerBlob;
  color += starSoftAzure * microPoint3D(bp, vec3(-0.10, -0.22,  0.10) + vec3(cos(t * 0.8 + 1.3), sin(t * 0.8 + 6.1), cos(t * 0.7 + 5.4)) * 0.002, spinAngle, dustTwinkle(t, 2.0, 4.8)) * insideInnerBlob;
  color += starFrostBlue * microPoint3D(bp, vec3(-0.16, -0.08,  0.16) + vec3(cos(t * 0.9 + 3.2), sin(t * 0.9 + 2.9), cos(t * 0.8 + 3.7)) * 0.002, spinAngle, dustTwinkle(t, 2.3, 6.0)) * insideInnerBlob;
  color += starDiamond   * microPoint3D(bp, vec3(-0.22,  0.14,  0.08) + vec3(cos(t * 0.7 + 5.1), sin(t * 1.0 + 6.0), cos(t * 0.6 + 1.9)) * 0.002, spinAngle, dustTwinkle(t, 1.8, 7.2)) * insideInnerBlob;
  color += starIceCyan   * microPoint3D(bp, vec3(-0.08,  0.22,  0.15) + vec3(cos(t * 0.8 + 0.7), sin(t * 1.0 + 2.9), cos(t * 0.7 + 0.1)) * 0.002, spinAngle, dustTwinkle(t, 2.1, 8.4)) * insideInnerBlob;
  color += starGlacier   * microPoint3D(bp, vec3( 0.00,  0.08,  0.22) + vec3(cos(t * 0.9 + 2.6), sin(t * 0.8 + 6.0), cos(t * 0.8 + 4.6)) * 0.002, spinAngle, dustTwinkle(t, 1.6, 9.6)) * insideInnerBlob;
  color += starPlatinum  * microPoint3D(bp, vec3( 0.15, -0.12, -0.08) + vec3(cos(t * 0.7 + 4.5), sin(t * 0.9 + 2.8), cos(t * 0.6 + 2.8)) * 0.002, spinAngle, dustTwinkle(t, 1.9, 10.8)) * insideInnerBlob;
  color += starFrostBlue * microPoint3D(bp, vec3( 0.20,  0.15, -0.06) + vec3(cos(t * 0.8 + 0.2), sin(t * 1.0 + 5.9), cos(t * 0.7 + 1.0)) * 0.002, spinAngle, dustTwinkle(t, 2.2, 12.0)) * insideInnerBlob;
  color += starDiamond   * microPoint3D(bp, vec3( 0.06,  0.22, -0.14) + vec3(cos(t * 0.9 + 2.1), sin(t * 1.0 + 2.7), cos(t * 0.8 + 5.5)) * 0.002, spinAngle, dustTwinkle(t, 1.7, 13.2)) * insideInnerBlob;
  color += starIceCyan   * microPoint3D(bp, vec3(-0.12,  0.18, -0.10) + vec3(cos(t * 0.7 + 4.0), sin(t * 0.8 + 5.8), cos(t * 0.6 + 3.8)) * 0.002, spinAngle, dustTwinkle(t, 2.0, 14.4)) * insideInnerBlob;
  color += starGlacier   * microPoint3D(bp, vec3(-0.18, -0.05, -0.12) + vec3(cos(t * 0.8 + 5.9), sin(t * 0.9 + 2.6), cos(t * 0.7 + 2.0)) * 0.002, spinAngle, dustTwinkle(t, 2.3, 15.6)) * insideInnerBlob;
  color += starPlatinum  * microPoint3D(bp, vec3(-0.06, -0.18, -0.15) + vec3(cos(t * 0.9 + 1.5), sin(t * 1.0 + 5.7), cos(t * 0.8 + 0.2)) * 0.002, spinAngle, dustTwinkle(t, 1.8, 16.8)) * insideInnerBlob;
  color += starDiamond   * microPoint3D(bp, vec3( 0.08, -0.05, -0.18) + vec3(cos(t * 0.7 + 3.4), sin(t * 1.0 + 2.5), cos(t * 0.6 + 4.7)) * 0.002, spinAngle, dustTwinkle(t, 2.1, 18.0)) * insideInnerBlob;
  color += starIceCyan   * microPoint3D(bp, vec3( 0.21, -0.22, -0.05) + vec3(cos(t * 0.8 + 4.2), sin(t * 0.8 + 1.3), cos(t * 0.7 + 3.3)) * 0.002, spinAngle, dustTwinkle(t, 1.7, 19.2)) * insideInnerBlob;
  color += starPlatinum  * microPoint3D(bp, vec3(-0.20,  0.02,  0.18) + vec3(cos(t * 0.9 + 0.8), sin(t * 0.9 + 4.7), cos(t * 0.8 + 5.1)) * 0.002, spinAngle, dustTwinkle(t, 2.0, 20.4)) * insideInnerBlob;
  color += starGlacier   * microPoint3D(bp, vec3( 0.04,  0.12,  0.20) + vec3(cos(t * 0.7 + 2.9), sin(t * 1.0 + 1.9), cos(t * 0.6 + 2.4)) * 0.002, spinAngle, dustTwinkle(t, 2.3, 21.6)) * insideInnerBlob;
  color += starDiamond   * microPoint3D(bp, vec3(-0.05, -0.10,  0.22) + vec3(cos(t * 0.8 + 5.4), sin(t * 0.9 + 3.8), cos(t * 0.7 + 0.7)) * 0.002, spinAngle, dustTwinkle(t, 1.8, 22.8)) * insideInnerBlob;
  color += starFrostBlue * microPoint3D(bp, vec3( 0.17,  0.14,  0.10) + vec3(cos(t * 0.9 + 1.7), sin(t * 0.8 + 5.2), cos(t * 0.8 + 4.2)) * 0.002, spinAngle, dustTwinkle(t, 2.1, 24.0)) * insideInnerBlob;
  color += starSoftAzure * microPoint3D(bp, vec3(-0.14, -0.19, -0.05) + vec3(cos(t * 0.7 + 3.6), sin(t * 1.0 + 0.4), cos(t * 0.6 + 1.8)) * 0.002, spinAngle, dustTwinkle(t, 1.9, 25.2)) * insideInnerBlob;

  // =========================================================================
  // 7. MINIMAL COOL CRYSTAL STAR GLINTS (Crisp Facet Scintillations)
  // =========================================================================
  
  // Glint 1: Upper-left sapphire crest (~10:30)
  vec3 glintPos1 = vec3(-0.18, 0.18, 0.24) + vec3(sin(t * 0.8) * 0.002, cos(t * 0.7) * 0.002, sin(t * 0.6) * 0.002);
  float glint1 = starGlint3D(bp, glintPos1, spinAngle, 0.034, starTwinkle(t, 2.0, 0.0) * 0.55);
  color += mix(starDiamond, starIceCyan, 0.6) * glint1 * insideInnerBlob;
  
  // Glint 2: Lower-right crest (~4:30)
  vec3 glintPos2 = vec3(0.18, -0.14, 0.22) + vec3(cos(t * 0.9) * 0.002, sin(t * 0.8) * 0.002, cos(t * 0.7) * 0.002);
  float glint2 = starGlint3D(bp, glintPos2, spinAngle, 0.032, starTwinkle(t, 1.8, 2.8) * 0.50);
  color += mix(starPlatinum, starIceCyan, 0.5) * glint2 * insideInnerBlob;

  // Glint 3: Upper-right facet fold (~2:00)
  vec3 glintPos3 = vec3(0.20, 0.16, 0.20) + vec3(sin(t * 0.7) * 0.002, cos(t * 0.9) * 0.002, sin(t * 0.8) * 0.002);
  float glint3 = starGlint3D(bp, glintPos3, spinAngle, 0.030, starTwinkle(t, 2.2, 4.2) * 0.48);
  color += mix(starGlacier, starIceCyan, 0.4) * glint3 * insideInnerBlob;

  // Glint 4: Center diamond core jewel (~center)
  vec3 glintPos4 = vec3(-0.02, 0.02, 0.28) + vec3(cos(t * 0.8) * 0.002, sin(t * 0.9) * 0.002, cos(t * 0.6) * 0.002);
  float glint4 = starGlint3D(bp, glintPos4, spinAngle, 0.032, starTwinkle(t, 1.7, 5.5) * 0.52);
  color += starDiamond * glint4 * insideInnerBlob;
  
  // =========================================================================
  // 8. TIGHT PERIMETER CUTOFF & TRANSPARENCY (Zero Spill Outside 4-Lobed Blob)
  // =========================================================================
  float edgeGlow = exp(-max(0.0, r - R_lobe) * 36.0);
  color *= edgeGlow;
  
  float alpha = clamp(length(color) * 1.4, 0.0, 1.0) * smoothstep(R_lobe + 0.025, R_lobe - 0.005, r);
  gl_FragColor = vec4(color, alpha);
}
`;

export default function MayaReceptionistVisualizer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const nextTimerRef = useRef<number | null>(null);
  const skipEffectPlayRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioMetricsRef = useRef({
    level: 0,
    bass: 0,
    mid: 0,
    high: 0,
    phase: 0,
  });
  const isPlayingRef = useRef(false);

  const [hasWebGL, setHasWebGL] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisibleOnScreen, setIsVisibleOnScreen] = useState(true);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const rawUid = useId().replace(/:/g, "");
  const outerGradId = `mini-blob-sapphire-${rawUid}`;
  const innerGradId = `mini-blob-amber-${rawUid}`;

  const ensureAudioAnalyser = useCallback((audio: HTMLAudioElement) => {
    if (typeof window === "undefined") return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        audioCtxRef.current = new AudioCtx();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }

      if (!analyserRef.current) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.84;
        analyserRef.current = analyser;
        const buf = new ArrayBuffer(analyser.frequencyBinCount);
        freqDataRef.current = new Uint8Array(buf);
      }

      if (!sourceNodeRef.current && analyserRef.current) {
        const source = ctx.createMediaElementSource(audio);
        source.connect(analyserRef.current);
        analyserRef.current.connect(ctx.destination);
        sourceNodeRef.current = source;
      }
    } catch {
      // Fallback safely to audio playback without Web Audio telemetry if restricted
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    isPlayingRef.current = false;
    setIsPlayingAudio(false);
  }, []);

  const playLanguageAt = useCallback(
    (idx: number) => {
      const lang = VOICE_LANGUAGES[idx];
      if (!lang || typeof window === "undefined") return;

      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = "none";
      }

      const audio = audioRef.current;
      ensureAudioAnalyser(audio);

      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.src = encodeURI(lang.audio);
      audio.currentTime = 0;

      audio.onended = () => {
        isPlayingRef.current = false;
        setIsPlayingAudio(false);
        nextTimerRef.current = window.setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % VOICE_LANGUAGES.length);
        }, 750);
      };

      audio.onerror = () => {
        isPlayingRef.current = false;
        setIsPlayingAudio(false);
        nextTimerRef.current = window.setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % VOICE_LANGUAGES.length);
        }, 2400);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlayingRef.current = true;
            setIsPlayingAudio(true);
          })
          .catch(() => {
            isPlayingRef.current = false;
            setIsPlayingAudio(false);
          });
      }
    },
    [ensureAudioAnalyser]
  );

  // Sync audio playback when audio mode is enabled & language changes while visible
  useEffect(() => {
    if (!isAudioEnabled || !isVisibleOnScreen) {
      stopAudio();
      return;
    }
    if (skipEffectPlayRef.current) {
      skipEffectPlayRef.current = false;
      return;
    }
    playLanguageAt(activeIndex);
  }, [activeIndex, isAudioEnabled, isVisibleOnScreen, playLanguageAt, stopAudio]);

  // Clean up audio element, Web Audio context, and timers on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {}
        sourceNodeRef.current = null;
      }
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch {}
        analyserRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, [stopAudio]);

  // Visual auto-cycle when muted (paused when audio mode owns timing or menu is open)
  useEffect(() => {
    if (!isVisibleOnScreen || shouldReduceMotion || isAudioEnabled || isLangMenuOpen) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % VOICE_LANGUAGES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isVisibleOnScreen, shouldReduceMotion, isAudioEnabled, isLangMenuOpen]);

  // Close language selector on outside click or Escape
  useEffect(() => {
    if (!isLangMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLangMenuOpen]);

  const handleSelectLanguage = (idx: number) => {
    setIsLangMenuOpen(false);
    skipEffectPlayRef.current = true;
    setIsAudioEnabled(true);
    setActiveIndex(idx);
    playLanguageAt(idx);
  };

  const handleToggleAudio = () => {
    if (isAudioEnabled) {
      skipEffectPlayRef.current = false;
      setIsAudioEnabled(false);
      stopAudio();
    } else {
      skipEffectPlayRef.current = true;
      setIsAudioEnabled(true);
      playLanguageAt(activeIndex);
    }
  };

  const activeLang = VOICE_LANGUAGES[activeIndex];

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        canvas.getContext("webgl", {
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }) ||
        (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    } catch {
      setHasWebGL(false);
      return;
    }

    if (!gl) {
      setHasWebGL(false);
      return;
    }

    function compileShader(type: number, source: string): WebGLShader | null {
      if (!gl) return null;
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

    if (!vertShader || !fragShader) {
      if (vertShader) gl.deleteShader(vertShader);
      if (fragShader) gl.deleteShader(fragShader);
      setHasWebGL(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      setHasWebGL(false);
      return;
    }

    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Program link error:", gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      setHasWebGL(false);
      return;
    }

    gl.useProgram(program);

    // Quad geometry (2 triangles covering clip space)
    const vertices = new Float32Array([
      -1.0, -1.0,
      1.0, -1.0,
      -1.0, 1.0,
      -1.0, 1.0,
      1.0, -1.0,
      1.0, 1.0,
    ]);

    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const posAttr = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

    const uTimeLoc = gl.getUniformLocation(program, "uTime");
    const uResLoc = gl.getUniformLocation(program, "uResolution");
    const uAudioLoc = gl.getUniformLocation(program, "uAudio");
    const uAudioPhaseLoc = gl.getUniformLocation(program, "uAudioPhase");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let width = 0;
    let height = 0;

    function resize() {
      if (!canvas || !container || !gl) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.floor(rect.width * dpr);
      height = Math.floor(rect.height * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
    resize();

    let animationFrameId = 0;
    const startTime = performance.now();
    let prevNow = startTime;
    let isVisible = true;
    const reducedMotion = Boolean(shouldReduceMotion);
    let renderedStatic = false;

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        setIsVisibleOnScreen(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    function render(now: number) {
      if (!reducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
      if (!isVisible && renderedStatic) return;
      if (!gl || !program || !canvas) return;

      const dt = Math.min((now - prevNow) * 0.001, 0.05);
      prevNow = now;
      const elapsed = reducedMotion ? 0.5 : (now - startTime) * 0.001;

      // Sample real-time vocal frequency bands (bass / mid-formants / high-air) & intensity
      let targetBass = 0;
      let targetMid = 0;
      let targetHigh = 0;

      const analyser = analyserRef.current;
      const freqData = freqDataRef.current;
      if (!reducedMotion && isPlayingRef.current && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);

        let bassSum = 0;
        for (let i = 1; i <= 2; i++) bassSum += freqData[i];
        targetBass = Math.min(1, (bassSum / (2 * 255)) * 1.45);

        let midSum = 0;
        for (let i = 3; i <= 14; i++) midSum += freqData[i];
        targetMid = Math.min(1, (midSum / (12 * 255)) * 1.75);

        let highSum = 0;
        for (let i = 15; i <= 46; i++) highSum += freqData[i];
        targetHigh = Math.min(1, (highSum / (32 * 255)) * 2.15);
      }

      const targetLevel = Math.min(
        1,
        targetBass * 0.24 + targetMid * 0.52 + targetHigh * 0.24
      );

      const m = audioMetricsRef.current;
      const attackAlpha = 1 - Math.exp(-dt * 8.0);
      const decayAlpha = 1 - Math.exp(-dt * 3.6);
      const lerpBand = (curr: number, target: number) =>
        curr + (target - curr) * (target > curr ? attackAlpha : decayAlpha);

      m.bass = lerpBand(m.bass, targetBass);
      m.mid = lerpBand(m.mid, targetMid);
      m.high = lerpBand(m.high, targetHigh);
      m.level = lerpBand(m.level, targetLevel);

      if (!reducedMotion) {
        m.phase += dt * (m.level * 1.4);
      }

      gl.useProgram(program);
      gl.uniform1f(uTimeLoc, elapsed);
      gl.uniform2f(uResLoc, width || canvas.width, height || canvas.height);
      gl.uniform4f(uAudioLoc, m.level, m.bass, m.mid, m.high);
      gl.uniform1f(uAudioPhaseLoc, m.phase);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      renderedStatic = true;
    }

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      if (gl) {
        if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
        if (vertShader) gl.deleteShader(vertShader);
        if (fragShader) gl.deleteShader(fragShader);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [shouldReduceMotion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-transparent pointer-events-none select-none"
    >
      {/* Reactive Apple-style Ambient Bloom synced to active voice language */}
      <motion.div
        className="absolute inset-0 pointer-events-none blur-3xl"
        animate={{
          opacity: shouldReduceMotion ? 0.25 : [0.22, 0.34, 0.22],
        }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                duration: 3.2,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        style={{
          background: `radial-gradient(ellipse 62% 52% at 50% 47%, ${activeLang.accent} 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)`,
          transition: "background 900ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />

      {/* Top-left Apple-grade Multilingual Support Pill */}
      <div className="absolute top-1 left-1 sm:top-2 sm:left-2 z-20 max-w-[52%] flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-[#0B0E14]/75 backdrop-blur-xl border border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <Mic className="w-3 h-3 text-white/90 shrink-0" strokeWidth={1.75} aria-hidden="true" />

        <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.04em] text-white/90 whitespace-nowrap truncate">
          Multilingual support
        </span>
      </div>

      {/* Top-right Selectable Language Pill & Compact Selector Menu */}
      <div
        ref={langMenuRef}
        className="absolute top-1 right-1 sm:top-2 sm:right-2 z-30 pointer-events-auto"
      >
        <button
          type="button"
          onClick={() => setIsLangMenuOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isLangMenuOpen}
          aria-label={`Select Maya voice language (current: ${activeLang.name})`}
          className="max-w-[42vw] sm:max-w-none flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-[#0B0E14]/80 hover:bg-[#121722]/90 backdrop-blur-xl border border-white/[0.11] hover:border-white/[0.24] shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300"
            style={{ backgroundColor: activeLang.primary }}
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeLang.code}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="text-[10px] sm:text-[11px] font-medium tracking-[0.02em] text-white/95 whitespace-nowrap truncate"
            >
              {activeLang.native}
              {activeLang.native !== activeLang.name && (
                <span className="hidden sm:inline text-neutral-400 font-normal"> · {activeLang.name}</span>
              )}
            </motion.span>
          </AnimatePresence>
          <ChevronDown
            className={`w-3 h-3 text-white/65 shrink-0 transition-transform duration-200 ${
              isLangMenuOpen ? "rotate-180" : "rotate-0"
            }`}
            strokeWidth={1.85}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence>
          {isLangMenuOpen && (
            <motion.div
              role="listbox"
              aria-label="Available Maya languages"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 mt-1.5 w-[236px] sm:w-[272px] p-1.5 rounded-2xl bg-[#0B0E14]/95 backdrop-blur-2xl border border-white/[0.14] shadow-[0_20px_50px_rgba(0,0,0,0.75)] grid grid-cols-2 gap-1"
            >
              {VOICE_LANGUAGES.map((lang, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectLanguage(idx)}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                      isSelected
                        ? "bg-white/[0.12] text-white"
                        : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: lang.primary,
                          opacity: isSelected ? 1 : 0.55,
                        }}
                      />
                      <span className="text-[11px] font-medium truncate">
                        {lang.native}
                      </span>
                    </span>
                    <span className="text-[9.5px] font-medium tracking-[0.06em] text-neutral-400 shrink-0">
                      {lang.code}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Primary Hardware-Accelerated WebGL Canvas (slightly lifted above bottom caption) */}
      {hasWebGL ? (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="MAYA interactive multilingual voice visualizer"
          className="relative z-10 w-full h-full block pointer-events-none -translate-y-3 sm:-translate-y-4"
        />
      ) : (
        /* Graceful High-Resolution Glass Fallback if WebGL is disabled */
        <div className="relative z-10 w-full h-full max-w-[260px] max-h-[260px] flex items-center justify-center -translate-y-3 sm:-translate-y-4">
          <img
            src="/images/receptionist-gem-glass.webp"
            alt="MAYA Voice Visualizer"
            className="w-full h-full object-contain pointer-events-none drop-shadow-[0_0_50px_rgba(56,189,248,0.25)]"
          />
        </div>
      )}

      {/* Bottom-center Apple-style Frosted Voice Caption Bar */}
      <div className="absolute bottom-1 sm:bottom-2 inset-x-2 sm:inset-x-4 z-20 flex justify-center">
        <div className="max-w-full inline-flex items-center gap-2.5 sm:gap-3 px-3.5 py-2 sm:px-4.5 sm:py-2.5 rounded-2xl sm:rounded-full bg-[#0B0E14]/82 backdrop-blur-xl border border-white/[0.10] shadow-[0_12px_36px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.09)]">
          {/* Mini 4-lobed spinning crystal blob replacing the bar equalizer */}
          <div className="relative w-5 h-5 shrink-0 flex items-center justify-center" aria-hidden="true">
            <div
              className="absolute inset-0 rounded-full blur-[4px] opacity-65"
              style={{
                background: `radial-gradient(circle, ${activeLang.accent} 0%, transparent 72%)`,
                transition: "background 900ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />

            {/* Outer spinning crystal shell */}
            <motion.svg
              viewBox="0 0 32 32"
              className="relative w-5 h-5 overflow-visible"
              animate={
                shouldReduceMotion
                  ? undefined
                  : { rotate: 360, scale: [0.96, 1.04, 0.96] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotate: { duration: 7.5, repeat: Infinity, ease: "linear" },
                      scale: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                    }
              }
            >
              <defs>
                <linearGradient id={outerGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop
                    offset="35%"
                    stopColor={activeLang.primary}
                    style={{ transition: "stop-color 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                  <stop
                    offset="72%"
                    stopColor="#2563EB"
                    style={{ transition: "stop-color 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                  <stop
                    offset="100%"
                    stopColor={activeLang.secondary}
                    style={{ transition: "stop-color 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                </linearGradient>
              </defs>
              <path
                d="M 16 3.5 C 19.4 3.5, 20.6 6.8, 22.5 9.5 C 25.2 11.4, 28.5 12.6, 28.5 16 C 28.5 19.4, 25.2 20.6, 22.5 22.5 C 20.6 25.2, 19.4 28.5, 16 28.5 C 12.6 28.5, 11.4 25.2, 9.5 22.5 C 6.8 20.6, 3.5 19.4, 3.5 16 C 3.5 12.6, 6.8 11.4, 9.5 9.5 C 11.4 6.8, 12.6 3.5, 16 3.5 Z"
                fill="#060913"
                fillOpacity="0.88"
                stroke={`url(#${outerGradId})`}
                strokeWidth="1.6"
              />
            </motion.svg>

            {/* Inner counter-rotating caustic ribbon */}
            <motion.svg
              viewBox="0 0 32 32"
              className="absolute inset-0 w-5 h-5"
              animate={shouldReduceMotion ? undefined : { rotate: -360 }}
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 11, repeat: Infinity, ease: "linear" }
              }
            >
              <defs>
                <linearGradient id={innerGradId} x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop
                    offset="0%"
                    stopColor={activeLang.secondary}
                    stopOpacity="0.95"
                    style={{ transition: "stop-color 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                  <stop
                    offset="50%"
                    stopColor={activeLang.primary}
                    stopOpacity="0.5"
                    style={{ transition: "stop-color 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path
                d="M 16 6.5 C 18.6 6.5, 19.5 9.0, 21.0 11.0 C 23.0 12.5, 25.5 13.4, 25.5 16 C 25.5 18.6, 23.0 19.5, 21.0 21.0 C 19.5 23.0, 18.6 25.5, 16 25.5 C 13.4 25.5, 12.5 23.0, 11.0 21.0 C 9.0 19.5, 6.5 18.6, 6.5 16 C 6.5 13.4, 9.0 12.5, 11.0 11.0 C 12.5 9.0, 13.4 6.5, 16 6.5 Z"
                fill="none"
                stroke={`url(#${innerGradId})`}
                strokeWidth="1"
              />
              <circle cx="16" cy="16" r="1.1" fill="#FFFFFF" fillOpacity="0.85" />
            </motion.svg>
          </div>

          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={activeLang.code}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 7, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -7, filter: "blur(4px)" }
                }
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="text-[11px] sm:text-[12.5px] font-normal tracking-[-0.01em] text-white/95 leading-snug"
              >
                “{activeLang.greeting}”
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Minimal Audio Playback Toggle */}
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isAudioEnabled ? "Mute Maya voice preview" : "Listen to Maya voice preview"}
            aria-pressed={isAudioEnabled}
            className={`pointer-events-auto shrink-0 inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
              isAudioEnabled
                ? "bg-white text-[#0B0E14] border-white shadow-[0_0_16px_rgba(255,255,255,0.28)]"
                : "bg-white/[0.08] hover:bg-white/[0.16] text-white/85 hover:text-white border-white/[0.14]"
            }`}
          >
            {isAudioEnabled ? (
              <Volume2
                className={`w-3.5 h-3.5 ${isPlayingAudio ? "animate-pulse" : ""}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
            ) : (
              <VolumeX className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

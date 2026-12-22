// Shared mutable progress ref for the pinned Hero 3D ScrollTrigger timeline.
// Mutated directly by GSAP onUpdate and read inside R3F useFrame — zero React
// re-renders per scroll frame.
export const heroScrollState = {
  progress: 0,
};

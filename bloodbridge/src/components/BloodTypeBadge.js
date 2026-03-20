export const BloodTypeBadge = (bloodType) => `
  <div class="blood-type-badge orbitron ${bloodType === 'O-' ? 'neon-glow' : ''}">
    ${bloodType}
  </div>
`;

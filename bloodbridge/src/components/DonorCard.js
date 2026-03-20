import { BloodTypeBadge } from './BloodTypeBadge.js';

export const DonorCard = (donor) => `
  <div class="donor-card glass-panel" tabindex="0">
    <div class="card-header">
      <div class="status-wrap">
        <span class="status-indicator ${donor.available ? 'online' : 'offline'}"></span>
        <span class="status-text">${donor.available ? 'ONLINE' : 'OFFLINE'}</span>
      </div>
      ${BloodTypeBadge(donor.bloodType)}
    </div>
    <div class="card-body">
      <h3>Donor ${donor.id}</h3>
      <p class="mono-text">${donor.distanceKm.toFixed(1)} km · ~${donor.etaMin} min ETA</p>
      <p class="meta-text">Last donated: ${donor.lastDonated}</p>
      <div class="badges">
        ${donor.verified ? '<span class="badge badge-verified">Verified ✓</span>' : ''}
        ${donor.available ? '<span class="badge badge-available">Available ✓</span>' : ''}
      </div>
    </div>
    <div class="card-footer">
      <button class="btn btn-primary dispatch-btn orbitron" data-id="${donor.id}">DISPATCH ALERT</button>
      <button class="btn btn-secondary details-btn" data-id="${donor.id}">DETAILS</button>
    </div>
  </div>
`;

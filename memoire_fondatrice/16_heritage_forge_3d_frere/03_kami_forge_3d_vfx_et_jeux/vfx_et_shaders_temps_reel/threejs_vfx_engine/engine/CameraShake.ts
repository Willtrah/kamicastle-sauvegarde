import * as THREE from 'three';

export class CameraShake {
  private trauma: number = 0;
  private decayRate: number = 2.5; // Trauma decay per second
  private maxTranslation: number = 0.45; // Max offset in studs/units
  private maxRotation: number = 0.04; // Max roll in radians
  private timeAccum: number = 0;
  private enabled: boolean = true;

  public triggerImpact(intensity: number = 0.8) {
    if (!this.enabled) return;
    this.trauma = Math.min(1.0, this.trauma + intensity);
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) this.trauma = 0;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public update(deltaTime: number): { offset: THREE.Vector3; roll: number } {
    if (!this.enabled || this.trauma <= 0.001) {
      this.trauma = 0;
      return { offset: new THREE.Vector3(0, 0, 0), roll: 0 };
    }

    this.timeAccum += deltaTime;
    // Shake power is proportional to trauma^2 (feels punchier and more natural)
    const shake = this.trauma * this.trauma;

    // Multidimensional frequency oscillation
    const ox = this.maxTranslation * shake * Math.sin(this.timeAccum * 55.0);
    const oy = this.maxTranslation * shake * Math.cos(this.timeAccum * 48.0);
    const oz = this.maxTranslation * shake * 0.5 * Math.sin(this.timeAccum * 62.0);
    const roll = this.maxRotation * shake * Math.sin(this.timeAccum * 42.0);

    // Decay trauma over time
    this.trauma = Math.max(0, this.trauma - this.decayRate * deltaTime);

    return {
      offset: new THREE.Vector3(ox, oy, oz),
      roll,
    };
  }

  public reset() {
    this.trauma = 0;
    this.timeAccum = 0;
  }
}

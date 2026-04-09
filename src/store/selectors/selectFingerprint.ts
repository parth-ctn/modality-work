import { type RootState } from "../store"; // ✅ Safe now
import { type FingerprintState } from "../slices/fingerprintSlice";

export const selectFingerprint = (state: RootState): FingerprintState => state.fingerprint;

export const LOGO_SCALE_MIN = 50;
export const LOGO_SCALE_MAX = 150;
export const LOGO_SCALE_DEFAULT = 100;
export const LOGO_POSITIONS = Object.freeze(["start", "center", "end"]);

export function normalizeLogoScale(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return LOGO_SCALE_DEFAULT;
  return Math.min(LOGO_SCALE_MAX, Math.max(LOGO_SCALE_MIN, Math.round(parsed / 10) * 10));
}

export function getLogoSettings(data, role, language = "en") {
  const positionKey = `${role}Position`;
  const scaleKey = `${role}Scale`;
  const logicalPosition = LOGO_POSITIONS.includes(data[positionKey])
    ? data[positionKey]
    : role === "providerLogo" ? "start" : "end";
  const slot = logicalPosition === "center"
    ? "center"
    : logicalPosition === "start"
      ? language === "ar" ? "right" : "left"
      : language === "ar" ? "left" : "right";

  return {
    scalePercent: normalizeLogoScale(data[scaleKey]),
    logicalPosition,
    slot,
  };
}

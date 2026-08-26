export type Palette = {
  id: string;
  name: string;
  description: string;
  primary: string;
  secondary: string;
  violet: string;
  neutral: string;
  warning: string;
  danger: string;
};

export const palettes: readonly Palette[] = [
  {
    id: "coastal",
    name: "Coastal",
    description: "Calm, clear, everyday.",
    primary: "#3563D6",
    secondary: "#13846D",
    violet: "#7660B5",
    neutral: "#587489",
    warning: "#A96509",
    danger: "#C34549",
  },
  {
    id: "orchard",
    name: "Orchard",
    description: "A softer point of view.",
    primary: "#6451B3",
    secondary: "#29784B",
    violet: "#426D9B",
    neutral: "#7B6177",
    warning: "#AC601F",
    danger: "#B64350",
  },
  {
    id: "ember",
    name: "Ember",
    description: "Warm, with intention.",
    primary: "#2C647D",
    secondary: "#A64D27",
    violet: "#7461A9",
    neutral: "#556B61",
    warning: "#936C00",
    danger: "#B83D62",
  },
] as const;

function luminance(hex: string) {
  const rgb = hex
    .match(/[a-f\d]{2}/gi)!
    .map((value) => parseInt(value, 16) / 255)
    .map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

export function contrastRatio(foreground: string, background = "#FFFFFF") {
  const values = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

import { LogoLoop } from "../vendor/react-bits/LogoLoop";

const channels = [
  { name: "WhatsApp", logo: "whatsapp" },
  { name: "Instagram", logo: "instagram" },
  { name: "TikTok", logo: "tiktok" },
  { name: "Facebook", logo: "facebook" },
  { name: "Google Maps", logo: "google-maps" },
];

const logos = channels.map((channel) => ({
  title: channel.name,
  node: (
    <span className="channel">
      <img src={`/logos/${channel.logo}.svg`} alt="" width="22" height="22" />
      {channel.name}
    </span>
  ),
}));

export default function Channels() {
  return (
    <LogoLoop
      logos={logos}
      speed={46}
      gap={14}
      logoHeight={24}
      fadeOut
      fadeOutWidth={0.16}
      hoverSpeed={0}
      draggable={false}
      intro={false}
      ariaLabel="Canales que puedes enlazar en tu página"
    />
  );
}

import heroAsset from "@/assets/hero.jpg";
import game1Asset from "@/assets/game1.jpg";
import game2Asset from "@/assets/game2.jpg";
import game3Asset from "@/assets/game3.jpg";
import logoEmblemAsset from "@/assets/logo-emblem.png";
import logoWordmarkAsset from "@/assets/logo-wordmark.png";

export const STUDIO_NAME = "THAT DAMN JESTER";
export const STUDIO_FULL_NAME = "THAT DAMN JESTER Entertainment";

export const heroImage = heroAsset;
export const logoEmblem = logoEmblemAsset;
export const logoWordmark = logoWordmarkAsset;

export const navLinks = [
  { href: "#games", label: "Games" },
  { href: "#studio", label: "Studio" },
  { href: "#careers", label: "Careers" },
  { href: "#newsletter", label: "Mailing list" },
] as const;

export const games = [
  {
    title: "Untitled Project 01",
    genre: "Dark fantasy action RPG",
    status: "In production",
    platforms: "PC · Console",
    image: game1Asset,
    alt: "A cracked porcelain jester mask above a burning throne room",
    blurb:
      "The king is dead and the fool has the crown. Fight through a court that turned on itself, where every boss was once in on the joke.",
  },
  {
    title: "Untitled Project 02",
    genre: "Open-sky exploration",
    status: "Prototype",
    platforms: "PC · Handheld",
    image: game2Asset,
    alt: "A brass clockwork airship sailing between floating islands at dusk",
    blurb:
      "Patch up a rattling airship and chart islands nobody bothered to name. No map markers, no hurry, just weather and curiosity.",
  },
  {
    title: "Untitled Project 03",
    genre: "Four-player co-op heist",
    status: "In concept",
    platforms: "PC · Console",
    image: game3Asset,
    alt: "Four masked thieves on a rainy rooftop facing a golden opera house",
    blurb:
      "One opera house, one night, four thieves who each swear they are the lead. Plan it together, improvise when it falls apart.",
  },
] as const;

export const pillars = [
  {
    number: "I",
    title: "The player gets the punchline",
    body: "Every system has to earn a reaction: a gasp, a grin, a groan. If it only looks good in a meeting, it goes.",
  },
  {
    number: "II",
    title: "Original worlds only",
    body: "We build our own universes from the first sketch. No licences, no sequels to someone else's idea.",
  },
  {
    number: "III",
    title: "Small teams, big swings",
    body: "Tight groups who own what they make. Fewer layers between an idea and a playable build.",
  },
  {
    number: "IV",
    title: "Craft without crunch",
    body: "Great games come from rested people. We plan like adults so nobody has to sleep under a desk.",
  },
] as const;

export const OPEN_APPLICATION = "Open application";

export const roles = [
  { title: "Gameplay Engineer", team: "Developer" },
  { title: "Concept Artist (Environment and Character)", team: "Artist" },
  { title: "3D Environment Artist and Level Designer", team: "Developer" },
  { title: "3D Character Animator and Rigging Artist", team: "Developer" },
] as const;

export const roleOptions = [...roles.map((r) => r.title), OPEN_APPLICATION];

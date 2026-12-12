import { AtSign, Bot, Briefcase, Camera, CircleDot, Code, Compass, Gem, GraduationCap, Headphones, MessageCircle, MessagesSquare, PenLine, Pin, PlayCircle, Search, Send, Sparkles, ThumbsUp, TrendingUp, type LucideIcon } from "lucide-react";
import type { Platform } from "@/lib/promotions";

/* Each promotion platform's icon and colour, shared by Promotional Tracking (components/super-admin-promotions.tsx) and
   its AI visibility panel (components/super-admin-ai-visibility.tsx). Generic icons: lucide ships no brand marks. */
export const PLATFORM_ICON: Record<Platform, LucideIcon> = { instagram: Camera, facebook: ThumbsUp, linkedin: Briefcase, telegram: Send, medium: PenLine, pinterest: Pin, coursera: GraduationCap, trustmrr: TrendingUp,
  reddit: MessagesSquare, discord: Headphones, devto: Code, chatgpt: Bot, claude: Sparkles, gemini: Gem, perplexity: Compass, youtube: PlayCircle, x: AtSign, whatsapp: MessageCircle, google_search: Search, other: CircleDot };
/** Validated categorical palette (dataviz default order); stacking order follows it, so colour follows the platform. */
export const PLATFORM_COLOR: Record<Platform, string> = { facebook: "#2a78d6", instagram: "#eb6834", telegram: "#1baf7a", linkedin: "#eda100", x: "#e87ba4", whatsapp: "#008300", other: "#6250d6", youtube: "#e34948", medium: "#3d3d3a", pinterest: "#a3176a", coursera: "#00838f", trustmrr: "#5b3fd1", google_search: "#4285f4",
  reddit: "#d93a00", discord: "#5865f2", devto: "#7a5c00", chatgpt: "#0f8a6c", claude: "#c15f3c", gemini: "#9b4fd1", perplexity: "#2a6f7d" };

import type { ComponentProps } from "react";
import { ChevronDownIcon } from "lucide-react";

/** Shared indicator for the shadcn accordion and lightweight native disclosures. */
export function AccordionChevron() {
  return <span data-slot="accordion-indicator" aria-hidden="true"><ChevronDownIcon data-slot="accordion-trigger-icon" /></span>;
}

/**
 * Keeps public learning answers server-rendered and usable before hydration.
 * The chevron comes first in the markup (it is absolutely positioned, app/globals.css), so a question heading that ends
 * the summary is followed directly by its answer: SEO and answer-engine checks look for the answer right after the
 * heading ("Direct answers", 2026-12-08). Put a question's other labels before its heading for the same reason.
 */
export function AccordionSummary({ children, ...props }: ComponentProps<"summary">) {
  return <summary {...props} data-slot="accordion-summary"><AccordionChevron />{children}</summary>;
}

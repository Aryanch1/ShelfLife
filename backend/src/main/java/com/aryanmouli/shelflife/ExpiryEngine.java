package com.aryanmouli.shelflife;

import com.aryanmouli.shelflife.CoachDtos.CoachResponse;
import com.aryanmouli.shelflife.CoachDtos.ShelfItemDto;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * ShelfLife expiry engine, mirroring lib/shelf.ts in the app: five
 * urgency bands, use first sorting, the donate window, and the
 * labelled DEMO coach used when no Gemini key is configured.
 * General guidance only: follow package dates, when in doubt throw
 * it out, not medical advice and not food safety advice.
 */
@Component
public class ExpiryEngine {

  public enum Band { EXPIRED, TODAY, WEEK, MONTH, FINE }

  public long daysUntil(String expiryDate, LocalDate today) {
    try {
      return ChronoUnit.DAYS.between(today, LocalDate.parse(expiryDate));
    } catch (DateTimeParseException | NullPointerException e) {
      return Long.MIN_VALUE;
    }
  }

  public Band urgencyBand(long days) {
    if (days == Long.MIN_VALUE || days < 0) return Band.EXPIRED;
    if (days == 0) return Band.TODAY;
    if (days <= 7) return Band.WEEK;
    if (days <= 30) return Band.MONTH;
    return Band.FINE;
  }

  public List<ShelfItemDto> sortUseFirst(List<ShelfItemDto> items, LocalDate today) {
    List<ShelfItemDto> sorted = new ArrayList<>(items == null ? List.of() : items);
    sorted.sort(Comparator.comparingLong(item -> {
      long days = daysUntil(item.expiryDate(), today);
      return days == Long.MIN_VALUE ? -9999 : days;
    }));
    return sorted;
  }

  /** Donate window: unopened shelf stable pantry food, 3 to 30 days left. */
  public boolean isDonateCandidate(ShelfItemDto item, LocalDate today) {
    if (!"pantry".equals(item.category())) return false;
    if (item.openedDate() != null && !item.openedDate().isBlank()) return false;
    long days = daysUntil(item.expiryDate(), today);
    return days >= 3 && days <= 30;
  }

  public List<ShelfItemDto> donateCandidates(List<ShelfItemDto> items, LocalDate today) {
    return sortUseFirst(items, today).stream()
        .filter(item -> isDonateCandidate(item, today))
        .toList();
  }

  public CoachResponse demoCoach(String kind, List<ShelfItemDto> items, String note) {
    return demoCoach(kind, items, note, LocalDate.now());
  }

  CoachResponse demoCoach(String kind, List<ShelfItemDto> items, String note, LocalDate today) {
    String extra = note != null && !note.isBlank() ? " You said: \"" + note.trim() + "\"." : "";
    List<ShelfItemDto> active = sortUseFirst(items, today);
    if (active.isEmpty()) {
      return new CoachResponse(
          "Your shelf is empty right now. Add the first item with its package date and I will "
              + "sort what to use first." + extra,
          List.of(
              "Start with the fridge door, where forgotten food hides.",
              "Copy the date exactly as printed on the package.",
              "General guidance only. When in doubt, throw it out."),
          "demo");
    }
    if ("donate".equals(kind)) {
      List<ShelfItemDto> candidates = donateCandidates(items, today);
      if (candidates.isEmpty()) {
        return new CoachResponse(
            "Nothing is in the donate window right now. The window is unopened shelf stable "
                + "pantry food with 3 to 30 days left." + extra,
            List.of(
                "Check the back of the pantry for sealed cans and packets.",
                "Donate before the last week so the food can still be used.",
                "Never donate opened or expired food."),
            "demo");
      }
      String names = String.join(", ", candidates.stream().map(ShelfItemDto::name).toList());
      return new CoachResponse(
          candidates.size() + " item(s) are in the donate window: " + names
              + ". Each one is unopened pantry food with enough days left for someone else "
              + "to use it well." + extra,
          List.of(
              "Check the package is sealed and undamaged before donating.",
              "Drop it off this week, while the window is open.",
              "Mark it donated here so your waste saved counter grows."),
          "demo");
    }
    if ("storage".equals(kind)) {
      return new CoachResponse(
          "Start with " + active.get(0).name() + ". Keep it at the front where you see it, "
              + "oldest in front, newest behind. Most food waste is forgotten food, so a "
              + "visible front row beats a perfect system." + extra,
          List.of(
              "Write the opened date on anything you open.",
              "Store cool, dry and dark, away from bathroom steam for medicine.",
              "General guidance only. Follow the package storage instructions."),
          "demo");
    }
    ShelfItemDto first = active.get(0);
    long days = daysUntil(first.expiryDate(), today);
    String lead;
    if (days == Long.MIN_VALUE || days < 0) {
      lead = first.name() + " is past its date. When in doubt, throw it out.";
    } else if (days == 0) {
      lead = "Use " + first.name() + " today, before anything else on the shelf.";
    } else {
      lead = "Plan " + first.name() + " first; it has " + days + " day(s) left.";
    }
    return new CoachResponse(
        lead + " A visible countdown turns waste into dinner." + extra,
        List.of(
            "Cook or use the top of the list first, every time.",
            "Move anything expiring today to the front row now.",
            "General guidance only. Follow package dates, and when in doubt, throw it out."),
        "demo");
  }
}

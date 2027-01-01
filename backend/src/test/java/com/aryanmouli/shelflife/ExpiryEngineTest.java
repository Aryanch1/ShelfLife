package com.aryanmouli.shelflife;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.aryanmouli.shelflife.CoachDtos.ShelfItemDto;
import com.aryanmouli.shelflife.ExpiryEngine.Band;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

class ExpiryEngineTest {

  private final ExpiryEngine engine = new ExpiryEngine();
  private final LocalDate today = LocalDate.of(2027, 1, 1);

  private ShelfItemDto item(String name, String category, String expiry, String opened) {
    return new ShelfItemDto(name, category, "pantry", expiry, 1, opened);
  }

  @Test
  void fiveUrgencyBandsAtEveryBoundary() {
    assertEquals(Band.EXPIRED, engine.urgencyBand(-1));
    assertEquals(Band.TODAY, engine.urgencyBand(0));
    assertEquals(Band.WEEK, engine.urgencyBand(7));
    assertEquals(Band.MONTH, engine.urgencyBand(8));
    assertEquals(Band.MONTH, engine.urgencyBand(30));
    assertEquals(Band.FINE, engine.urgencyBand(31));
  }

  @Test
  void daysUntilAndBadDates() {
    assertEquals(0, engine.daysUntil("2027-01-01", today));
    assertEquals(12, engine.daysUntil("2027-01-13", today));
    assertEquals(Long.MIN_VALUE, engine.daysUntil("not-a-date", today));
    assertEquals(Band.EXPIRED, engine.urgencyBand(engine.daysUntil("not-a-date", today)));
  }

  @Test
  void useFirstSortPutsExpiredOnTop() {
    List<ShelfItemDto> sorted = engine.sortUseFirst(List.of(
        item("Later", "pantry", "2027-03-01", null),
        item("Expired", "fridge", "2026-12-30", null),
        item("Today", "fridge", "2027-01-01", null)), today);
    assertEquals(List.of("Expired", "Today", "Later"),
        sorted.stream().map(ShelfItemDto::name).toList());
  }

  @Test
  void donateWindowIsUnopenedPantryThreeToThirtyDays() {
    assertTrue(engine.isDonateCandidate(item("Beans", "pantry", "2027-01-13", null), today));
    assertFalse(engine.isDonateCandidate(item("Beans", "pantry", "2027-01-02", null), today));
    assertFalse(engine.isDonateCandidate(item("Beans", "pantry", "2027-02-15", null), today));
    assertFalse(engine.isDonateCandidate(item("Beans", "pantry", "2027-01-13", "2026-12-20"), today));
    assertFalse(engine.isDonateCandidate(item("Tablets", "medicine", "2027-01-13", null), today));
  }

  @Test
  void demoCoachIsLabelledAndSafe() {
    var empty = engine.demoCoach("use-first", List.of(), "", today);
    assertEquals("demo", empty.source());
    var expired = engine.demoCoach("use-first",
        List.of(item("Old milk", "fridge", "2026-12-20", null)), "", today);
    assertTrue(expired.message().contains("throw it out"));
    var donate = engine.demoCoach("donate",
        List.of(item("Beans", "pantry", "2027-01-13", null)), "", today);
    assertTrue(donate.message().contains("Beans"));
    assertEquals(3, donate.tips().size());
  }
}

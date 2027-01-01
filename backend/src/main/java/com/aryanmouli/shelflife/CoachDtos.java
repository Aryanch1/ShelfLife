package com.aryanmouli.shelflife;

import java.util.List;

/** Request and response shapes for POST /api/coach and GET /api/health. */
public final class CoachDtos {
  private CoachDtos() {}

  public record ShelfItemDto(
      String name,
      String category,
      String location,
      String expiryDate,
      Integer quantity,
      String openedDate) {}

  public record CoachRequest(String kind, List<ShelfItemDto> items, String note) {}

  public record CoachResponse(String message, List<String> tips, String source) {}

  public record HealthResponse(String status, String app, String coach) {}
}

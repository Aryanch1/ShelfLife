package com.aryanmouli.shelflife;

import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * POST /api/coach answers with the live Gemini coach when
 * GEMINI_API_KEY is configured, and with the labelled demo coach
 * (source "demo") otherwise. The response always says which.
 */
@RestController
@CrossOrigin(origins = "*")
public class CoachController {

  private final GeminiClient gemini;
  private final ExpiryEngine engine;

  public CoachController(GeminiClient gemini, ExpiryEngine engine) {
    this.gemini = gemini;
    this.engine = engine;
  }

  @GetMapping("/api/health")
  public CoachDtos.HealthResponse health() {
    return new CoachDtos.HealthResponse(
        "ok", "shelflife", gemini.isConfigured() ? "live" : "demo");
  }

  @PostMapping("/api/coach")
  public CoachDtos.CoachResponse coach(
      @RequestBody(required = false) CoachDtos.CoachRequest request) {
    CoachDtos.CoachRequest r = request == null
        ? new CoachDtos.CoachRequest("use-first", List.of(), "") : request;
    String kind = switch (r.kind() == null ? "" : r.kind()) {
      case "storage", "donate" -> r.kind();
      default -> "use-first";
    };
    CoachDtos.CoachRequest clean =
        new CoachDtos.CoachRequest(kind, r.items() == null ? List.of() : r.items(), r.note());
    if (gemini.isConfigured()) {
      try {
        return gemini.coach(clean);
      } catch (Exception e) {
        return engine.demoCoach(clean.kind(), clean.items(), clean.note());
      }
    }
    return engine.demoCoach(clean.kind(), clean.items(), clean.note());
  }
}
